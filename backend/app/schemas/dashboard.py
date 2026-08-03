import uuid
from datetime import datetime

from pydantic import BaseModel

from typing import Optional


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
from typing import Optional

class KPIAvecVariation(BaseModel):
    valeur: float
    variation_percent: float  # positif ou négatif vs il y a 30 jours

class KPIsAdmin(BaseModel):
    agences: KPIAvecVariation
    utilisateurs: KPIAvecVariation
    formateurs: KPIAvecVariation
    apprenants: KPIAvecVariation
    formations: KPIAvecVariation
    formations_publiees: KPIAvecVariation
    formations_brouillon: KPIAvecVariation
    certificats: KPIAvecVariation
    quiz_realises: KPIAvecVariation
    taux_reussite_moyen: KPIAvecVariation

class PointMensuel(BaseModel):
    mois: str  # "2026-01"
    valeur: float

class RepartitionUtilisateurs(BaseModel):
    admin: int
    responsable: int
    formateur: int
    apprenant: int

class TopFormationLigne(BaseModel):
    id: uuid.UUID
    titre: str
    nombre_inscrits: int
    progression_moyenne: float
    taux_reussite: float
    statut: str

class StatsRapides(BaseModel):
    formation_plus_populaire: Optional[str] = None
    taux_completion_global: float
    nombre_moyen_cours_suivis: float
    certificats_delivres_aujourdhui: int

class AgenceStat(BaseModel):
    nom: str
    ville: str
    nombre_utilisateurs: int
    nombre_formations: int

class DashboardAdminComplet(BaseModel):
    kpis: KPIsAdmin
    evolution_inscriptions: list[PointMensuel]
    repartition_utilisateurs: RepartitionUtilisateurs
    formations_publiees_par_mois: list[PointMensuel]
    progression_moyenne_par_mois: list[PointMensuel]
    top_formations: list[TopFormationLigne]
    stats_rapides: StatsRapides
    agences_stats: list[AgenceStat]