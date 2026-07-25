import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class InscriptionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    formation_id: uuid.UUID
    progression_percent: float
    started_at: datetime
    completed_at: Optional[datetime] = None


class CoursStatut(BaseModel):
    """État calculé d'un cours pour l'utilisateur courant — pas stocké tel quel."""
    id: uuid.UUID
    titre: str
    ordre: int
    is_complete: bool
    is_unlocked: bool

class ChapitreProgression(BaseModel):
    id: uuid.UUID
    titre: str
    cours: list[CoursStatut]

class ModuleProgression(BaseModel):
    id: uuid.UUID
    titre: str
    chapitres: list[ChapitreProgression]   # ← remplace "cours: list[CoursStatut]"

class FormationProgression(BaseModel):
    formation_id: uuid.UUID
    progression_percent: float
    is_enrolled: bool
    modules: list[ModuleProgression]