import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class AgenceBase(BaseModel):
    nom: str
    ville: str
    adresse: Optional[str] = None
    telephone: Optional[str] = None


class AgenceCreate(AgenceBase):
    pass


class AgenceUpdate(BaseModel):
    nom: Optional[str] = None
    ville: Optional[str] = None
    adresse: Optional[str] = None
    telephone: Optional[str] = None


class AgenceRead(AgenceBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    created_at: datetime


class AgenceStats(BaseModel):
    total_users: int
    total_responsables: int
    total_formateurs: int
    total_apprenants: int


class AgenceWithStats(AgenceRead):
    stats: AgenceStats