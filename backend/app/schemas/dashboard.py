import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict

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
    is_online: bool = False
    last_seen_at: datetime | None = None
    formations: list[FormationSuivi]

class ApprenantConnexion(BaseModel):
    id: uuid.UUID
    login_at: datetime
    logout_at: Optional[datetime] = None
# ─── Détail apprenant (formateur → réponses + chats Nova) ───

class QuestionCorrectionRead(BaseModel):
    """Correction d'une question dans une soumission d'activité."""
    question_id: uuid.UUID | None = None
    texte: str
    choix: list[str]
    votre_reponse: int | None = None
    bonne_reponse: int
    is_correct: bool


class SoumissionActiviteRead(BaseModel):
    """Soumission d'un élève à une activité (quiz/exercice)."""
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    activite_id: uuid.UUID
    activite_titre: str
    activite_type: str
    cours_titre: str
    submitted_at: datetime
    score: float | None = None
    feedback: str | None = None
    reponses: list[int] | None = None
    correction: list[QuestionCorrectionRead] | None = None


class SoumissionEvaluationRead(BaseModel):
    """Soumission d'un élève à une évaluation (fin de module / finale)."""
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    evaluation_id: uuid.UUID
    evaluation_titre: str
    evaluation_type: str
    submitted_at: datetime
    score: float
    reponses: list[int]
    questions: list[dict]  # [{texte, choix, reponse_correcte, votre_reponse, is_correct}]


class QuizIAResultatApprenantRead(BaseModel):
    """Quiz IA ad hoc réalisé par l'élève."""
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    session_id: uuid.UUID | None = None
    session_titre: str | None = None
    created_at: datetime
    score: int
    total: int
    pourcentage: float
    corrections: list[dict]
    message: str | None = None


class ChatIAMessageRead(BaseModel):
    """Message d'une session Nova."""
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    role: str
    contenu: str
    created_at: datetime


class ChatIASessionFormateurRead(BaseModel):
    """Session Nova avec ses messages."""
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    titre: str | None = None
    created_at: datetime
    messages: list[ChatIAMessageRead]


class ApprenantDetailRead(BaseModel):
    """Détail complet d'un apprenant (quiz, évaluations, chats Nova)."""
    user_id: uuid.UUID
    full_name: str
    email: str
    formations: list[FormationSuivi]
    soumissions_activites: list[SoumissionActiviteRead]
    soumissions_evaluations: list[SoumissionEvaluationRead]
    quiz_ia_resultats: list[QuizIAResultatApprenantRead]
    sessions_ia: list[ChatIASessionFormateurRead]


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
