import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict

from app.models.notification import TypeNotification


class NotificationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    type: TypeNotification
    titre: str
    contenu: Optional[str] = None
    lien: Optional[str] = None
    lu: bool
    created_at: datetime


class NotificationCount(BaseModel):
    count: int