from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session, joinedload

from app.models.activite import Activite, Question, Soumission


class ActiviteRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_activite(self, activite: Activite) -> Activite:
        self.db.add(activite)
        self.db.commit()
        self.db.refresh(activite)
        return activite

    def get_activite(self, activite_id: UUID) -> Optional[Activite]:
        return (
            self.db.query(Activite)
            .options(joinedload(Activite.questions))
            .filter(Activite.id == activite_id)
            .first()
        )

    def add_question(self, question: Question) -> Question:
        self.db.add(question)
        self.db.commit()
        self.db.refresh(question)
        return question

    def create_soumission(self, soumission: Soumission) -> Soumission:
        self.db.add(soumission)
        self.db.commit()
        self.db.refresh(soumission)
        return soumission

    def get_soumission(self, soumission_id: UUID) -> Optional[Soumission]:
        return self.db.query(Soumission).filter(Soumission.id == soumission_id).first()

    def update_soumission(self, soumission: Soumission) -> Soumission:
        self.db.commit()
        self.db.refresh(soumission)
        return soumission

    def list_soumissions(self, activite_id: UUID, user_id: Optional[UUID] = None) -> list[Soumission]:
        query = self.db.query(Soumission).filter(Soumission.activite_id == activite_id)
        if user_id:
            query = query.filter(Soumission.user_id == user_id)
        return query.order_by(Soumission.submitted_at.desc()).all()