from uuid import UUID

from sqlalchemy.orm import Session

from app.models.quiz_ia import QuizIAResultat


class QuizIARepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, resultat: QuizIAResultat) -> QuizIAResultat:
        self.db.add(resultat)
        self.db.commit()
        self.db.refresh(resultat)
        return resultat

    def list_for_user(self, user_id: UUID) -> list[QuizIAResultat]:
        return (
            self.db.query(QuizIAResultat)
            .filter(QuizIAResultat.user_id == user_id)
            .order_by(QuizIAResultat.created_at.desc())
            .all()
        )