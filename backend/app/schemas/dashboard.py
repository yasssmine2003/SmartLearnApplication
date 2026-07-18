import uuid
from datetime import datetime

from pydantic import BaseModel

from typing import Optional
class DashboardAdmin(BaseModel):
    total_agences: int
    total_utilisateurs: int
    total_formateurs: int
    total_apprenants: int
    total_formations: int
    formations_publiees: int
    formations_brouillon: int


class DashboardResponsable(BaseModel):
    agence_nom: str
    total_utilisateurs: int
    total_formateurs: int
    total_apprenants: int


class FormationResume(BaseModel):
    id: uuid.UUID
    titre: str
    nombre_inscrits: int
    progression_moyenne: float


class DashboardFormateur(BaseModel):
    total_formations: int
    total_apprenants_touches: int
    formations: list[FormationResume]


class FormationEnCours(BaseModel):
    id: uuid.UUID
    titre: str
    progression_percent: float


class ActiviteRecente(BaseModel):
    texte: str
    date: datetime


class DashboardApprenant(BaseModel):
    formations_en_cours: list[FormationEnCours]
    total_certificats: int
    total_formations_terminees: int
    activite_recente: list[ActiviteRecente]
class FormationSuivi(BaseModel):
    formation_id: uuid.UUID
    formation_titre: str
    progression_percent: float
    inscrit_le: datetime
    termine_le: Optional[datetime] = None
    total_cours: int
    cours_completes: int
    score_moyen_quiz: Optional[float] = None


class ApprenantSuivi(BaseModel):
    user_id: uuid.UUID
    full_name: str
    email: str
    formations: list[FormationSuivi]