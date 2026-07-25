import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict

from app.models.evaluation import TypeEvaluation


class EvaluationQuestionCreate(BaseModel):
    texte: str
    choix: list[str]
    reponse_correcte: int


class EvaluationCreate(BaseModel):
    titre: str
    type: TypeEvaluation
    seuil_reussite: float = 60.0
    module_id: Optional[uuid.UUID] = None  # requis si type=fin_module, ignoré si type=finale


class EvaluationQuestionForApprenant(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    texte: str
    choix: list[str]


class EvaluationQuestionForFormateur(EvaluationQuestionForApprenant):
    reponse_correcte: int


class EvaluationStatut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    titre: str
    type: TypeEvaluation
    seuil_reussite: float
    is_unlocked: bool
    meilleur_score: Optional[float] = None
    reussie: bool = False


class EvaluationDetailApprenant(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    titre: str
    type: TypeEvaluation
    seuil_reussite: float
    questions: list[EvaluationQuestionForApprenant]


class EvaluationDetailFormateur(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    titre: str
    type: TypeEvaluation
    seuil_reussite: float
    questions: list[EvaluationQuestionForFormateur]


class EvaluationSubmit(BaseModel):
    reponses: list[int]


class EvaluationResultat(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    score: float
    reussie: bool
    seuil_reussite: float