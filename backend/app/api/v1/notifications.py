from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_email
from app.core.email import EmailService
from app.database.session import get_db
from app.models.user import User
from app.schemas.notification import NotificationRead, NotificationCount
from app.services.notification_service import NotificationService

router = APIRouter(prefix="/notifications", tags=["Notifications"])


def get_notification_service(db: Session = Depends(get_db), email: EmailService = Depends(get_email)) -> NotificationService:
    return NotificationService(db, email)


@router.get("/", response_model=list[NotificationRead])
def list_notifications(service: NotificationService = Depends(get_notification_service), current_user: User = Depends(get_current_user)):
    return service.list_notifications(current_user.id)


@router.get("/non-lues/count", response_model=NotificationCount)
def count_unread(service: NotificationService = Depends(get_notification_service), current_user: User = Depends(get_current_user)):
    return NotificationCount(count=service.count_unread(current_user.id))


@router.patch("/{notification_id}/read", status_code=204)
def mark_read(notification_id: UUID, service: NotificationService = Depends(get_notification_service), current_user: User = Depends(get_current_user)):
    service.mark_read(notification_id, current_user.id)


@router.patch("/read-all", status_code=204)
def mark_all_read(service: NotificationService = Depends(get_notification_service), current_user: User = Depends(get_current_user)):
    service.mark_all_read(current_user.id)