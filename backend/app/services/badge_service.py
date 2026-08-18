from uuid import UUID

from sqlalchemy.orm import Session

from app.models.badge import Badge, BadgeObtenu
from app.models.progression import CoursProgression, Inscription
from app.models.certificat import Certificat
from app.models.activite import Soumission
from app.models.chat_ia import ChatIASession
from app.models.quiz_ia import QuizIAResultat
from app.repositories.badge_repository import BadgeRepository
from app.schemas.badge import BadgeObtenuRead, BadgeRead, MesBadgesRead


class BadgeService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = BadgeRepository(db)

    # ─── Évaluation des critères ────────────────────────────────────────────
    def _evaluate_criteria(self, user_id: UUID, criteres: dict) -> bool:
        ctype = criteres.get("type")

        if ctype == "premier_cours":
            return self._count_cours_completes(user_id) >= 1

        if ctype == "nb_cours":
            seuil = criteres.get("seuil", 1)
            return self._count_cours_completes(user_id) >= seuil

        if ctype == "formation_terminee":
            return self._count_formations_terminees(user_id) >= 1

        if ctype == "certificat":
            return self._count_certificats(user_id) >= 1

        if ctype == "quiz_reussi":
            return self._has_quiz_reussi(user_id)

        if ctype == "score_parfait":
            return self._has_score_parfait(user_id)

        if ctype == "chat_nova":
            return self._has_chat_nova(user_id)

        return False

    def _count_cours_completes(self, user_id: UUID) -> int:
        return (
            self.db.query(CoursProgression)
            .filter(CoursProgression.user_id == user_id, CoursProgression.is_complete.is_(True))
            .count()
        )

    def _count_formations_terminees(self, user_id: UUID) -> int:
        return (
            self.db.query(Inscription)
            .filter(Inscription.user_id == user_id, Inscription.completed_at.isnot(None))
            .count()
        )

    def _count_certificats(self, user_id: UUID) -> int:
        return self.db.query(Certificat).filter(Certificat.user_id == user_id).count()

    def _has_quiz_reussi(self, user_id: UUID) -> bool:
        # Quiz officiels (Activite/Soumission) avec score >= 70
        quiz_officiel = (
            self.db.query(Soumission)
            .filter(Soumission.user_id == user_id, Soumission.score.isnot(None), Soumission.score >= 70)
            .first()
        )
        if quiz_officiel:
            return True
        # Quiz IA ad hoc avec pourcentage >= 70
        quiz_ia = (
            self.db.query(QuizIAResultat)
            .filter(QuizIAResultat.user_id == user_id, QuizIAResultat.pourcentage >= 70)
            .first()
        )
        return quiz_ia is not None

    def _has_score_parfait(self, user_id: UUID) -> bool:
        quiz_officiel = (
            self.db.query(Soumission)
            .filter(Soumission.user_id == user_id, Soumission.score.isnot(None), Soumission.score >= 100)
            .first()
        )
        if quiz_officiel:
            return True
        quiz_ia = (
            self.db.query(QuizIAResultat)
            .filter(QuizIAResultat.user_id == user_id, QuizIAResultat.pourcentage >= 100)
            .first()
        )
        return quiz_ia is not None

    def _has_chat_nova(self, user_id: UUID) -> bool:
        return (
            self.db.query(ChatIASession)
            .filter(ChatIASession.user_id == user_id)
            .count() > 0
        )

    # ─── Attribution ────────────────────────────────────────────────────────
    def check_and_award(self, user_id: UUID) -> list[Badge]:
        """Évalue tous les badges du catalogue et attribue ceux qui ne le sont pas encore."""
        badges = self.repository.list_all()
        obtained_ids = self.repository.get_obtained_badge_ids(user_id)
        newly_awarded = []

        for badge in badges:
            if badge.id in obtained_ids:
                continue
            if self._evaluate_criteria(user_id, badge.criteres):
                self.repository.create_obtained(user_id, badge.id)
                newly_awarded.append(badge)
                self._notify(user_id, badge)

        return newly_awarded

    def _notify(self, user_id: UUID, badge: Badge):
        try:
            from app.services.notification_service import NotificationService
            from app.models.notification import TypeNotification

            service = NotificationService(self.db, None)
            service.notify(
                user_id=user_id,
                type=TypeNotification.BADGE,
                titre=f"{badge.emoji} Nouveau badge : {badge.nom} !",
                contenu=badge.description or "Tu as débloqué un nouveau badge.",
                lien="/badges",
            )
        except Exception:
            # Ne bloque jamais l'attribution d'un badge si la notification échoue
            pass

    # ─── Lecture ────────────────────────────────────────────────────────────
    def list_mes_badges(self, user_id: UUID) -> MesBadgesRead:
        badges = self.repository.list_all()
        obtained_ids = self.repository.get_obtained_badge_ids(user_id)

        result = []
        for badge in badges:
            obtained = badge.id in obtained_ids
            obtenu_le = None
            if obtained:
                obtained_row = self.repository.get_obtained(user_id, badge.id)
                obtenu_le = obtained_row.obtenu_le if obtained_row else None
            result.append(
                BadgeObtenuRead(
                    badge=BadgeRead(
                        id=badge.id, code=badge.code, nom=badge.nom,
                        description=badge.description, emoji=badge.emoji,
                        categorie=badge.categorie.value,
                    ),
                    obtenu=obtained,
                    obtenu_le=obtenu_le,
                )
            )

        return MesBadgesRead(badges=result, total_obtenus=len(obtained_ids))

    def count_badges(self, user_id: UUID) -> int:
        return self.repository.count_obtained(user_id)
