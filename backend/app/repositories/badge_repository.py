from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.badge import Badge, BadgeObtenu


class BadgeRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_all(self) -> list[Badge]:
        return self.db.query(Badge).order_by(Badge.id).all()

    def get_by_code(self, code: str) -> Optional[Badge]:
        return self.db.query(Badge).filter(Badge.code == code).first()

    def get_obtained_badge_ids(self, user_id: UUID) -> set[UUID]:
        rows = (
            self.db.query(BadgeObtenu.badge_id)
            .filter(BadgeObtenu.user_id == user_id)
            .all()
        )
        return {row[0] for row in rows}

    def get_obtained(self, user_id: UUID, badge_id: UUID) -> Optional[BadgeObtenu]:
        return (
            self.db.query(BadgeObtenu)
            .filter(BadgeObtenu.user_id == user_id, BadgeObtenu.badge_id == badge_id)
            .first()
        )

    def create_obtained(self, user_id: UUID, badge_id: UUID) -> BadgeObtenu:
        obtained = BadgeObtenu(user_id=user_id, badge_id=badge_id)
        self.db.add(obtained)
        self.db.commit()
        self.db.refresh(obtained)
        return obtained

    def count_obtained(self, user_id: UUID) -> int:
        return self.db.query(BadgeObtenu).filter(BadgeObtenu.user_id == user_id).count()
