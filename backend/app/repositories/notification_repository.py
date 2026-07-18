from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.notification import Notification, TypeNotification


class NotificationRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, user_id: UUID, type: TypeNotification, titre: str, contenu: str | None = None, lien: str | None = None) -> Notification:
        notif = Notification(user_id=user_id, type=type, titre=titre, contenu=contenu, lien=lien)
        self.db.add(notif)
        self.db.commit()
        self.db.refresh(notif)
        return notif

    def list_for_user(self, user_id: UUID, limit: int = 30) -> list[Notification]:
        return (
            self.db.query(Notification)
            .filter(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
            .limit(limit)
            .all()
        )

    def count_unread(self, user_id: UUID) -> int:
        return (
            self.db.query(func.count(Notification.id))
            .filter(Notification.user_id == user_id, Notification.lu.is_(False))
            .scalar()
        )

    def mark_read(self, notification_id: UUID, user_id: UUID) -> None:
        self.db.query(Notification).filter(
            Notification.id == notification_id, Notification.user_id == user_id
        ).update({"lu": True})
        self.db.commit()

    def mark_all_read(self, user_id: UUID) -> None:
        self.db.query(Notification).filter(Notification.user_id == user_id, Notification.lu.is_(False)).update({"lu": True})
        self.db.commit()