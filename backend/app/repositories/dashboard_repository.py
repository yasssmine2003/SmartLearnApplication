from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.agence import Agence
from app.models.user import User, UserRole
from app.models.formation import Formation, StatutFormation, Module, Cours, Chapitre
from app.models.progression import Inscription, CoursProgression
from app.models.certificat import Certificat
from app.models.activite import Activite, Soumission, TypeActivite
from datetime import datetime, timedelta, timezone
from sqlalchemy import extract

class DashboardRepository:
    def __init__(self, db: Session):
        self.db = db

    # ─── Admin ───
    def count_agences(self) -> int:
        return self.db.query(Agence).count()

    def count_users_by_role_global(self) -> dict:
        rows = (
            self.db.query(User.role, func.count(User.id))
            .filter(User.is_active.is_(True))
            .group_by(User.role)
            .all()
        )
        counts = {role.value: 0 for role in UserRole}
        for role, count in rows:
            counts[role.value] = count
        return counts

    def count_formations_by_statut(self) -> dict:
        rows = self.db.query(Formation.statut, func.count(Formation.id)).group_by(Formation.statut).all()
        counts = {statut.value: 0 for statut in StatutFormation}
        for statut, count in rows:
            counts[statut.value] = count
        return counts

    # ─── Formateur ───
    def get_formations_resume(self, formateur_id: UUID) -> list[dict]:
        formations = self.db.query(Formation).filter(Formation.formateur_id == formateur_id).all()
        result = []
        for f in formations:
            stats = (
                self.db.query(
                    func.count(Inscription.id), func.coalesce(func.avg(Inscription.progression_percent), 0.0)
                )
                .filter(Inscription.formation_id == f.id)
                .first()
            )
            result.append({
                "id": f.id, "titre": f.titre,
                "nombre_inscrits": stats[0], "progression_moyenne": round(stats[1], 1),
            })
        return result

    def count_apprenants_touches(self, formateur_id: UUID) -> int:
        return (
            self.db.query(func.count(func.distinct(Inscription.user_id)))
            .join(Formation, Inscription.formation_id == Formation.id)
            .filter(Formation.formateur_id == formateur_id)
            .scalar()
        )

    def get_apprenants_suivi(self, formateur_id: UUID, formation_id: UUID | None = None) -> list[dict]:
        """
        Renvoie un enregistrement par APPRENANT (pas par ligne d'inscription) :
        chaque apprenant contient la liste de ses formations suivies chez ce formateur,
        avec la progression, le nombre de cours terminés et le score moyen aux quiz.
        """
        query = (
            self.db.query(
                User.id, User.full_name, User.email,
                Formation.id, Formation.titre,
                Inscription.progression_percent, Inscription.started_at, Inscription.completed_at,
            )
            .select_from(Inscription)
            .join(Formation, Inscription.formation_id == Formation.id)
            .join(User, Inscription.user_id == User.id)
            .filter(Formation.formateur_id == formateur_id, User.role == UserRole.APPRENANT)
        )
        if formation_id:
            query = query.filter(Formation.id == formation_id)

        rows = query.order_by(Inscription.progression_percent.desc()).all()

        result_par_ligne = []
        for user_id, full_name, email, f_id, f_titre, progression, started_at, completed_at in rows:
            total_cours = (
                self.db.query(func.count(Cours.id))
                .join(Chapitre, Cours.chapitre_id == Chapitre.id)
                .filter(Module.formation_id == f_id)
                .scalar()
            )
            cours_completes = (
                self.db.query(func.count(CoursProgression.id))
                .join(Cours, CoursProgression.cours_id == Cours.id)
                .join(Chapitre, Cours.chapitre_id == Chapitre.id)
                .filter(
                    Module.formation_id == f_id,
                    CoursProgression.user_id == user_id,
                    CoursProgression.is_complete.is_(True),
                )
                .scalar()
            )
            score_moyen_quiz = (
                self.db.query(func.avg(Soumission.score))
                .join(Activite, Soumission.activite_id == Activite.id)
                .join(Cours, Activite.cours_id == Cours.id)
                .join(Chapitre, Cours.chapitre_id == Chapitre.id)
                .filter(
                    Module.formation_id == f_id,
                    Soumission.user_id == user_id,
                    Activite.type == TypeActivite.QUIZ,
                )
                .scalar()
            )

            result_par_ligne.append({
                "user_id": user_id, "full_name": full_name, "email": email,
                "formation_id": f_id, "formation_titre": f_titre,
                "progression_percent": progression, "inscrit_le": started_at, "termine_le": completed_at,
                "total_cours": total_cours, "cours_completes": cours_completes,
                "score_moyen_quiz": round(score_moyen_quiz, 1) if score_moyen_quiz is not None else None,
            })

        # ─── Regroupement : un apprenant = une seule entrée, avec ses formations en liste ───
        apprenants_regroupes = {}
        for ligne in result_par_ligne:
            uid = ligne["user_id"]
            if uid not in apprenants_regroupes:
                apprenants_regroupes[uid] = {
                    "user_id": uid,
                    "full_name": ligne["full_name"],
                    "email": ligne["email"],
                    "formations": [],
                }
            apprenants_regroupes[uid]["formations"].append({
                "formation_id": ligne["formation_id"],
                "formation_titre": ligne["formation_titre"],
                "progression_percent": ligne["progression_percent"],
                "inscrit_le": ligne["inscrit_le"],
                "termine_le": ligne["termine_le"],
                "total_cours": ligne["total_cours"],
                "cours_completes": ligne["cours_completes"],
                "score_moyen_quiz": ligne["score_moyen_quiz"],
            })

        return list(apprenants_regroupes.values())

    # ─── Apprenant ───
    def get_formations_en_cours(self, user_id: UUID) -> list[dict]:
        rows = (
            self.db.query(Formation.id, Formation.titre, Inscription.progression_percent)
            .join(Inscription, Inscription.formation_id == Formation.id)
            .filter(Inscription.user_id == user_id, Inscription.progression_percent < 100)
            .all()
        )
        return [{"id": r[0], "titre": r[1], "progression_percent": r[2]} for r in rows]

    def count_certificats(self, user_id: UUID) -> int:
        return self.db.query(Certificat).filter(Certificat.user_id == user_id).count()

    def count_formations_terminees(self, user_id: UUID) -> int:
        return (
            self.db.query(Inscription)
            .filter(Inscription.user_id == user_id, Inscription.completed_at.isnot(None))
            .count()
        )
    

    def _variation(self, count_now: int, count_il_y_a_30j: int) -> float:
        if count_il_y_a_30j == 0:
            return 100.0 if count_now > 0 else 0.0
        return round(((count_now - count_il_y_a_30j) / count_il_y_a_30j) * 100, 1)

    def get_kpis_admin(self) -> dict:
        il_y_a_30j = datetime.now(timezone.utc) - timedelta(days=30)

        def compter(model, extra_filter=None, avant=None):
            q = self.db.query(func.count(model.id))
            if extra_filter is not None:
                q = q.filter(extra_filter)
            if avant:
                q = q.filter(model.created_at <= avant)
            return q.scalar()

        agences_now, agences_avant = compter(Agence), compter(Agence, avant=il_y_a_30j)
        users_now, users_avant = compter(User), compter(User, avant=il_y_a_30j)
        formateurs_now = compter(User, User.role == UserRole.FORMATEUR)
        formateurs_avant = compter(User, User.role == UserRole.FORMATEUR, il_y_a_30j)
        apprenants_now = compter(User, User.role == UserRole.APPRENANT)
        apprenants_avant = compter(User, User.role == UserRole.APPRENANT, il_y_a_30j)
        formations_now, formations_avant = compter(Formation), compter(Formation, avant=il_y_a_30j)
        publiees_now = compter(Formation, Formation.statut == StatutFormation.PUBLIEE)
        publiees_avant = compter(Formation, Formation.statut == StatutFormation.PUBLIEE, il_y_a_30j)
        brouillon_now = compter(Formation, Formation.statut == StatutFormation.BROUILLON)
        brouillon_avant = compter(Formation, Formation.statut == StatutFormation.BROUILLON, il_y_a_30j)

        certificats_now = self.db.query(func.count(Certificat.id)).scalar()
        certificats_avant = (
            self.db.query(func.count(Certificat.id)).filter(Certificat.delivre_le <= il_y_a_30j).scalar()
        )

        quiz_now = self.db.query(func.count(Soumission.id)).filter(Soumission.score.isnot(None)).scalar()
        quiz_avant = (
            self.db.query(func.count(Soumission.id))
            .filter(Soumission.score.isnot(None), Soumission.submitted_at <= il_y_a_30j)
            .scalar()
        )

        taux_reussite_moyen = self.db.query(func.avg(Soumission.score)).filter(Soumission.score.isnot(None)).scalar()

        return {
            "agences": {"valeur": agences_now, "variation_percent": self._variation(agences_now, agences_avant)},
            "utilisateurs": {"valeur": users_now, "variation_percent": self._variation(users_now, users_avant)},
            "formateurs": {"valeur": formateurs_now, "variation_percent": self._variation(formateurs_now, formateurs_avant)},
            "apprenants": {"valeur": apprenants_now, "variation_percent": self._variation(apprenants_now, apprenants_avant)},
            "formations": {"valeur": formations_now, "variation_percent": self._variation(formations_now, formations_avant)},
            "formations_publiees": {"valeur": publiees_now, "variation_percent": self._variation(publiees_now, publiees_avant)},
            "formations_brouillon": {"valeur": brouillon_now, "variation_percent": self._variation(brouillon_now, brouillon_avant)},
            "certificats": {"valeur": certificats_now, "variation_percent": self._variation(certificats_now, certificats_avant)},
            "quiz_realises": {"valeur": quiz_now, "variation_percent": self._variation(quiz_now, quiz_avant)},
            "taux_reussite_moyen": {"valeur": round(taux_reussite_moyen or 0, 1), "variation_percent": 0.0},
        }

    def get_evolution_inscriptions(self, mois: int = 12) -> list[dict]:
        rows = (
            self.db.query(
                extract("year", Inscription.started_at).label("annee"),
                extract("month", Inscription.started_at).label("mois"),
                func.count(Inscription.id),
            )
            .group_by("annee", "mois")
            .order_by("annee", "mois")
            .all()
        )
        return [{"mois": f"{int(r[0])}-{int(r[1]):02d}", "valeur": r[2]} for r in rows][-mois:]

    def get_formations_publiees_par_mois(self, mois: int = 12) -> list[dict]:
        rows = (
            self.db.query(
                extract("year", Formation.created_at).label("annee"),
                extract("month", Formation.created_at).label("mois"),
                func.count(Formation.id),
            )
            .filter(Formation.statut == StatutFormation.PUBLIEE)
            .group_by("annee", "mois")
            .order_by("annee", "mois")
            .all()
        )
        return [{"mois": f"{int(r[0])}-{int(r[1]):02d}", "valeur": r[2]} for r in rows][-mois:]

    def get_progression_moyenne_par_mois(self, mois: int = 12) -> list[dict]:
        """Nombre de cours complétés par mois — indicateur de l'activité réelle d'apprentissage.
        On compte les CoursProgression dont is_complete = True, groupés par mois de completed_at.
        Cela donne une courbe d'activité temporelle : plus la valeur est haute, plus les apprenants
        ont été actifs ce mois-ci (cours terminés)."""
        rows = (
            self.db.query(
                extract("year", CoursProgression.completed_at).label("annee"),
                extract("month", CoursProgression.completed_at).label("mois"),
                func.count(CoursProgression.id),
            )
            .filter(CoursProgression.is_complete.is_(True), CoursProgression.completed_at.isnot(None))
            .group_by("annee", "mois")
            .order_by("annee", "mois")
            .all()
        )
        return [{"mois": f"{int(r[0])}-{int(r[1]):02d}", "valeur": r[2]} for r in rows][-mois:]

    def get_repartition_utilisateurs(self) -> dict:
        counts = self.count_users_by_role_global()  # méthode déjà existante depuis le Sprint 8
        return counts

    def get_top_formations(self, limit: int = 5) -> list[dict]:
        formations = self.db.query(Formation).filter(Formation.statut == StatutFormation.PUBLIEE).all()
        result = []
        for f in formations:
            stats = (
                self.db.query(
                    func.count(Inscription.id),
                    func.coalesce(func.avg(Inscription.progression_percent), 0.0),
                    func.count(Inscription.id).filter(Inscription.completed_at.isnot(None)),
                )
                .filter(Inscription.formation_id == f.id)
                .first()
            )
            nb_inscrits, prog_moyenne, nb_termines = stats
            taux_reussite = round((nb_termines / nb_inscrits) * 100, 1) if nb_inscrits > 0 else 0.0
            result.append({
                "id": f.id, "titre": f.titre, "nombre_inscrits": nb_inscrits,
                "progression_moyenne": round(prog_moyenne, 1), "taux_reussite": taux_reussite,
                "statut": f.statut.value,
            })
        result.sort(key=lambda x: x["nombre_inscrits"], reverse=True)
        return result[:limit]

    def get_stats_rapides(self) -> dict:
        top = self.get_top_formations(limit=1)
        formation_populaire = top[0]["titre"] if top else None

        total_inscriptions = self.db.query(func.count(Inscription.id)).scalar()
        total_terminees = self.db.query(func.count(Inscription.id)).filter(Inscription.completed_at.isnot(None)).scalar()
        taux_completion = round((total_terminees / total_inscriptions) * 100, 1) if total_inscriptions > 0 else 0.0

        total_cours_completes = (
            self.db.query(func.count(CoursProgression.id))
            .filter(CoursProgression.is_complete.is_(True))
            .scalar()
        )
        total_users_avec_progression = (
            self.db.query(func.count(func.distinct(CoursProgression.user_id)))
            .filter(CoursProgression.is_complete.is_(True))
            .scalar()
        )
        moyenne_cours = round(total_cours_completes / total_users_avec_progression, 1) if total_users_avec_progression > 0 else 0.0

        aujourdhui = datetime.now(timezone.utc).date()
        certificats_today = (
            self.db.query(func.count(Certificat.id))
            .filter(func.date(Certificat.delivre_le) == aujourdhui)
            .scalar()
        )

        return {
            "formation_plus_populaire": formation_populaire,
            "taux_completion_global": taux_completion,
            "nombre_moyen_cours_suivis": moyenne_cours,
            "certificats_delivres_aujourdhui": certificats_today,
        }

    def get_agences_stats(self) -> list[dict]:
        agences = self.db.query(Agence).all()
        result = []
        for a in agences:
            nb_users = self.db.query(func.count(User.id)).filter(User.agence_id == a.id).scalar()
            nb_formations = (
                self.db.query(func.count(Formation.id))
                .join(User, Formation.formateur_id == User.id)
                .filter(User.agence_id == a.id)
                .scalar()
            )
            result.append({"nom": a.nom, "ville": a.ville, "nombre_utilisateurs": nb_users, "nombre_formations": nb_formations})
        return result
