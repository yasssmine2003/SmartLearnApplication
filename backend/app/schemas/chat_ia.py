import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict

from app.models.chat_ia import RoleMessageIA


class ChatIASessionCreate(BaseModel):
    formation_id: Optional[uuid.UUID] = None


class ChatIASessionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    formation_id: Optional[uuid.UUID] = None
    titre: Optional[str] = None
    created_at: datetime


class ChatIAMessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    role: RoleMessageIA
    contenu: str
    created_at: datetime


class NewSessionMessage(BaseModel):
    question: str
    contexte: Optional[str] = None 
     # texte d'un PDF ad hoc uploadé dans le chat, le cas échéant
class ChatIASessionRename(BaseModel):
    titre: str