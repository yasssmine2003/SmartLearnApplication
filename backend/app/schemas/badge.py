import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class BadgeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    code: str
    nom: str
    description: Optional[str] = None
    emoji: str
    categorie: str


class BadgeObtenuRead(BaseModel):
    """Un badge avec son état pour l'utilisateur courant."""
    badge: BadgeRead
    obtenu: bool
    obtenu_le: Optional[datetime] = None


class MesBadgesRead(BaseModel):
    badges: list[BadgeObtenuRead]
    total_obtenus: int
