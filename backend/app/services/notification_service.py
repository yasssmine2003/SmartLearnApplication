from uuid import UUID

from sqlalchemy.orm import Session

from app.core.email import EmailService
from app.models.notification import TypeNotification
from app.repositories.notification_repository import NotificationRepository


class NotificationService:
    def __init__(self, db: Session, email_service: EmailService):
        self.db = db
        self.repository = NotificationRepository(db)
        self.email_service = email_service

    def notify(
        self, user_id: UUID, type: TypeNotification, titre: str,
        contenu: str | None = None, lien: str | None = None,
        also_email: bool = False, user_email: str | None = None,
    ):
        notif = self.repository.create(user_id, type, titre, contenu, lien)
        if also_email and user_email:
            self.email_service.send(to=user_email, subject=titre, body=contenu or titre)
        return notif

    def list_notifications(self, user_id: UUID):
        return self.repository.list_for_user(user_id)

    def count_unread(self, user_id: UUID) -> int:
        return self.repository.count_unread(user_id)

    def mark_read(self, notification_id: UUID, user_id: UUID):
        self.repository.mark_read(notification_id, user_id)

    def mark_all_read(self, user_id: UUID):
        self.repository.mark_all_read(user_id)