import uuid
from typing import Optional
from pydantic import BaseModel

class RecommandationFormation(BaseModel):
    formation_id: uuid.UUID
    titre: str
    categorie: Optional[str] = None
    niveau: Optional[str] = None
    score: float
    raison: str