from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.agence import Agence
from app.models.user import User, UserRole
from app.models.formation import Formation, StatutFormation, Module, Cours, Chapitre
from app.models.progression import Inscription, CoursProgression
from app.models.certificat import Certificat
from app.models.activite import Activite, Soumission, TypeActivite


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