from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.formation import Formation, StatutFormation, CategorieFormation, NiveauFormation
from app.models.progression import Inscription
from app.models.activite import Activite, Soumission, TypeActivite
from app.models.formation import Cours, Module, Chapitre
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


VALEUR_NEUTRE = 0.5


class RecommendationService:
    def __init__(self, db: Session):
        self.db = db

    def _calculer_profil_interet(self, user_id: UUID) -> dict[str, float]:
        """
    Score d'intérêt (0 à 1) par catégorie.
    Basé sur la moyenne des scores de quiz obtenus
    dans les formations de chaque catégorie.
    Valeur neutre si aucune donnée.
        """

        rows = (
        self.db.query(
            Formation.categorie,
            func.avg(Soumission.score)
        )
        .join(Module, Module.formation_id == Formation.id)
        .join(Chapitre, Chapitre.module_id == Module.id)
        .join(Cours, Cours.chapitre_id == Chapitre.id)
        .join(Activite, Activite.cours_id == Cours.id)
        .join(Soumission, Soumission.activite_id == Activite.id)
        .filter(
            Soumission.user_id == user_id,
            Activite.type == TypeActivite.QUIZ,
            Formation.categorie.isnot(None),
            Soumission.score.isnot(None)
        )
        .group_by(Formation.categorie)
        .all()
    )

        profil = {
        categorie.value: VALEUR_NEUTRE
        for categorie in CategorieFormation
    }

        for categorie, score_moyen in rows:
            if categorie is not None:
                profil[categorie.value] = round(
                (score_moyen or 0) / 100,
                2
            )

        return profil

    def _calculer_niveau_global(self, user_id: UUID) -> NiveauFormation:
        """Niveau global de l'apprenant, dérivé de sa moyenne générale aux quiz."""
        moyenne = (
            self.db.query(func.avg(Soumission.score))
            .filter(Soumission.user_id == user_id, Soumission.score.isnot(None))
            .scalar()
        )
        if moyenne is None:
            return NiveauFormation.DEBUTANT  # cold start : on part du principe qu'un nouvel apprenant débute
        if moyenne >= 80:
            return NiveauFormation.AVANCE
        if moyenne >= 50:
            return NiveauFormation.INTERMEDIAIRE
        return NiveauFormation.DEBUTANT

    def get_recommandations(self, user_id: UUID, limit: int = 5) -> list[dict]:
        deja_inscrit_ids = {
        row[0] for row in self.db.query(Inscription.formation_id).filter(Inscription.user_id == user_id).all()
    }

        toutes_formations = self.db.query(Formation).filter(Formation.statut == StatutFormation.PUBLIEE).all()
        if not toutes_formations:
            return []

    # Le corpus TF-IDF inclut TOUTES les formations publiées (même déjà suivies) —
    # nécessaire pour construire correctement le profil utilisateur à partir de son historique.
        vectoriseur, matrice_toutes = self._construire_vectoriseur(toutes_formations)
        formations_par_id = {f.id: f for f in toutes_formations}

        profil_utilisateur = self._vecteur_profil_utilisateur(user_id, vectoriseur, formations_par_id, matrice_toutes)

        candidates = [f for f in toutes_formations if f.id not in deja_inscrit_ids]
        if not candidates:
            return []

        profil_interet = self._calculer_profil_interet(user_id)
        niveau_apprenant = self._calculer_niveau_global(user_id)

        popularites = dict(
        self.db.query(Inscription.formation_id, func.count(Inscription.id)).group_by(Inscription.formation_id).all()
    )
        max_popularite = max(popularites.values()) if popularites else 1

        resultats = []
        for f in candidates:
            if f.prerequis_formation_id and f.prerequis_formation_id not in deja_inscrit_ids:
                continue  # prérequis non satisfait, on écarte comme en V1

            index = list(formations_par_id.keys()).index(f.id)
            vecteur_formation = matrice_toutes[index].toarray()

            # Similarité cosinus entre le profil de l'apprenant et cette formation
            if profil_utilisateur.sum() == 0:
                similarite_contenu = 0.0  # cold start : pas de signal textuel, on retombe sur catégorie/niveau
            else:
                similarite_contenu = float(cosine_similarity(profil_utilisateur, vecteur_formation)[0][0])

            interet = profil_interet.get(f.categorie.value, VALEUR_NEUTRE) if f.categorie else VALEUR_NEUTRE
            compat_niveau = 1.0 if f.niveau == niveau_apprenant else (0.6 if f.niveau else VALEUR_NEUTRE)
            popularite = popularites.get(f.id, 0) / max_popularite

        # Pondération V2 : le contenu textuel entre maintenant dans le calcul
            score = round(
            0.30 * interet + 0.25 * compat_niveau + 0.20 * similarite_contenu + 0.15 * 1.0 + 0.10 * popularite, 3
        )

            raison = self._generer_raison(f, interet, compat_niveau, similarite_contenu)

            resultats.append({
            "formation_id": f.id, "titre": f.titre, "categorie": f.categorie.value if f.categorie else None,
            "niveau": f.niveau.value if f.niveau else None, "score": score, "raison": raison,
        })

        resultats.sort(key=lambda r: r["score"], reverse=True)
        return resultats[:limit]

    def _generer_raison(self, formation, interet: float, compat_niveau: float, similarite_contenu: float) -> str:
        if similarite_contenu >= 0.3:
            return "Le contenu ressemble aux formations que tu as déjà suivies et aimées."
        if interet >= 0.75:
            return f"Tu excelles en {formation.categorie.value} — cette formation va plus loin !"
        if compat_niveau == 1.0:
            return "Formation adaptée à ton niveau actuel."
        return "Formation recommandée pour découvrir de nouvelles compétences."
    



    def _construire_vectoriseur(self, formations: list[Formation]):
        """Construit un vectoriseur TF-IDF sur le titre + description de toutes les formations candidates."""
        textes = [f"{f.titre} {f.description or ''}" for f in formations]
        vectoriseur = TfidfVectorizer(max_features=150, stop_words=None)
        matrice = vectoriseur.fit_transform(textes)
        return vectoriseur, matrice

    def _vecteur_profil_utilisateur(self, user_id: UUID, vectoriseur, formations_par_id: dict, matrice_formations):
        """Moyenne pondérée des vecteurs TF-IDF des formations déjà suivies, pondérée par l'engagement.
        Retourne un vecteur nul si l'apprenant n'a encore aucun historique (cold start)."""
        inscriptions = self.db.query(Inscription).filter(Inscription.user_id == user_id).all()
        if not inscriptions:
            return np.zeros((1, matrice_formations.shape[1]))

        vecteurs_ponderes = []
        poids_total = 0.0
        for insc in inscriptions:
            formation = formations_par_id.get(insc.formation_id)
            if not formation:
                continue  # formation non publiée ou hors du corpus candidat
            index = list(formations_par_id.keys()).index(insc.formation_id)
            poids = max(insc.progression_percent / 100, 0.1)  # au moins 0.1 pour ne jamais ignorer totalement
            vecteurs_ponderes.append(matrice_formations[index].toarray() * poids)
            poids_total += poids

        if not vecteurs_ponderes or poids_total == 0:
            return np.zeros((1, matrice_formations.shape[1]))

        return sum(vecteurs_ponderes) / poids_total