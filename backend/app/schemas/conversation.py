import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class MessageCreate(BaseModel):
    contenu: str


class MessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    sender_id: uuid.UUID
    contenu: str
    envoye_le: datetime
    lu: bool


class ConversationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    formateur_id: uuid.UUID
    apprenant_id: uuid.UUID
    formation_id: uuid.UUID


class ConversationSummary(BaseModel):
    """Pour la liste des conversations — évite de charger tous les messages."""
    id: uuid.UUID
    autre_participant_nom: str
    formation_titre: str
    dernier_message: str | None = None
    dernier_message_le: datetime | None = None
    non_lus: int
from app.models.conversation import TypeMessage

class MessageCreate(BaseModel):
    contenu: str
    type: TypeMessage = TypeMessage.TEXTE


class MessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    sender_id: uuid.UUID
    type: TypeMessage
    contenu: str | None = None
    fichier_url: str | None = None
    fichier_nom: str | None = None
    fichier_taille: int | None = None
    envoye_le: datetime
    lu: bool