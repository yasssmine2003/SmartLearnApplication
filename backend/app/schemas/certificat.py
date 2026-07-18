import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class EligibiliteCertificat(BaseModel):
    eligible: bool
    progression_percent: float
    score_moyen_quiz: float | None
    raison: str | None = None


class CertificatRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    code_verification: uuid.UUID
    formation_id: uuid.UUID
    delivre_le: datetime


class CertificatVerification(BaseModel):
    valide: bool
    nom_apprenant: str | None = None
    titre_formation: str | None = None
    delivre_le: datetime | None = None
class CertificatDetaille(BaseModel):
    id: uuid.UUID
    code_verification: uuid.UUID
    delivre_le: datetime
    apprenant_nom: str
    formation_titre: str