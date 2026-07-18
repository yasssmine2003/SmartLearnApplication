import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, field_validator

from app.models.activite import TypeActivite


# ─── Question ───
class QuestionCreate(BaseModel):
    texte: str
    choix: list[str]
    reponse_correcte: int

    @field_validator("reponse_correcte")
    @classmethod
    def valider_index(cls, v, info):
        choix = info.data.get("choix")
        if choix is not None and not (0 <= v < len(choix)):
            raise ValueError("L'index de la réponse correcte doit correspondre à un des choix.")
        return v


class QuestionForFormateur(BaseModel):
    """Vue complète, avec la bonne réponse — réservée au formateur/admin."""
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    texte: str
    choix: list[str]
    reponse_correcte: int


class QuestionForApprenant(BaseModel):
    """Vue tronquée, SANS la réponse correcte — utilisée quand l'apprenant passe le quiz."""
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    texte: str
    choix: list[str]


# ─── Activité ───
class ActiviteCreate(BaseModel):
    titre: str
    type: TypeActivite
    consigne: Optional[str] = None


class ActiviteForFormateur(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    titre: str
    type: TypeActivite
    consigne: Optional[str] = None
    cours_id: uuid.UUID
    questions: list[QuestionForFormateur] = []


class ActiviteForApprenant(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    titre: str
    type: TypeActivite
    consigne: Optional[str] = None
    questions: list[QuestionForApprenant] = []


# ─── Soumission ───
class SoumissionCreate(BaseModel):
    reponses: Optional[list[int]] = None       # pour un quiz
    contenu_texte: Optional[str] = None         # pour exercice/projet


class SoumissionCorrection(BaseModel):
    score: float
    feedback: Optional[str] = None



class QuestionCorrection(BaseModel):
    question_id: uuid.UUID
    texte: str
    choix: list[str]
    votre_reponse: Optional[int] = None
    bonne_reponse: int
    is_correct: bool


class SoumissionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    user_id: uuid.UUID
    activite_id: uuid.UUID
    reponses: Optional[list[int]] = None
    contenu_texte: Optional[str] = None
    score: Optional[float] = None
    feedback: Optional[str] = None
    submitted_at: datetime
    corrected_at: Optional[datetime] = None
    correction: Optional[list[QuestionCorrection]] = None   # ← ajouté