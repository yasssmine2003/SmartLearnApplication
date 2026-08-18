from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.formation import Formation, StatutFormation, CategorieFormation, NiveauFormation
from app.models.progression import Inscription
from app.models.activite import Activite, Soumission, TypeActivite
from app.models.formation import Cours, Module, Chapitre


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

        formations = self.db.query(Formation).filter(Formation.statut == StatutFormation.PUBLIEE).all()
        candidates = [f for f in formations if f.id not in deja_inscrit_ids]

        if not candidates:
            return []

        profil_interet = self._calculer_profil_interet(user_id)
        niveau_apprenant = self._calculer_niveau_global(user_id)

        # Popularité : nombre d'inscrits par formation, normalisé par le max observé
        popularites = dict(
            self.db.query(Inscription.formation_id, func.count(Inscription.id))
            .group_by(Inscription.formation_id)
            .all()
        )
        max_popularite = max(popularites.values()) if popularites else 1

        resultats = []
        for f in candidates:
            interet = profil_interet.get(f.categorie.value, VALEUR_NEUTRE) if f.categorie else VALEUR_NEUTRE
            compat_niveau = 1.0 if f.niveau == niveau_apprenant else (0.6 if f.niveau else VALEUR_NEUTRE)

            prerequis_ok = 1.0
            if f.prerequis_formation_id and f.prerequis_formation_id not in deja_inscrit_ids:
                prerequis_ok = 0.0  # prérequis non satisfait → on écarte plutôt que de mal noter
            if f.prerequis_formation_id and prerequis_ok == 0.0:
                continue  # on ne recommande jamais une formation dont le prérequis manque

            popularite = popularites.get(f.id, 0) / max_popularite

            score = round(
                0.4 * interet + 0.3 * compat_niveau + 0.2 * prerequis_ok + 0.1 * popularite, 3
            )

            raison = self._generer_raison(f, interet, compat_niveau)

            resultats.append({
                "formation_id": f.id, "titre": f.titre, "categorie": f.categorie.value if f.categorie else None,
                "niveau": f.niveau.value if f.niveau else None, "score": score, "raison": raison,
            })

        resultats.sort(key=lambda r: r["score"], reverse=True)
        return resultats[:limit]

    def _generer_raison(self, formation, interet: float, compat_niveau: float) -> str:
        """Explication simple, basée sur des règles (pas de LLM à ce stade — c'est la V3)."""
        if interet >= 0.75:
            return f"Tu excelles en {formation.categorie.value} — cette formation va plus loin !"
        if compat_niveau == 1.0:
            return "Formation adaptée à ton niveau actuel."
        return "Formation recommandée pour découvrir de nouvelles compétences."