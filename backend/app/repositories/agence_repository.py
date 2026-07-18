from typing import Optional
from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.agence import Agence
from app.models.user import User, UserRole


class AgenceRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, agence_id: UUID) -> Optional[Agence]:
        return self.db.query(Agence).filter(Agence.id == agence_id).first()

    def list_all(self, skip: int = 0, limit: int = 20) -> tuple[list[Agence], int]:
        query = self.db.query(Agence)
        total = query.count()
        agences = query.offset(skip).limit(limit).all()
        return agences, total

    def create(self, agence: Agence) -> Agence:
        self.db.add(agence)
        self.db.commit()
        self.db.refresh(agence)
        return agence

    def update(self, agence: Agence) -> Agence:
        self.db.commit()
        self.db.refresh(agence)
        return agence

    def delete(self, agence: Agence) -> None:
        self.db.delete(agence)
        self.db.commit()

    def count_users_by_role(self, agence_id: UUID) -> dict:
        rows = (
            self.db.query(User.role, func.count(User.id))
            .filter(User.agence_id == agence_id, User.is_active.is_(True))
            .group_by(User.role)
            .all()
        )
        counts = {role.value: 0 for role in UserRole}
        for role, count in rows:
            counts[role.value] = count
        return counts