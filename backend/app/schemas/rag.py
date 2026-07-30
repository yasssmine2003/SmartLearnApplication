from pydantic import BaseModel
from typing import Optional


class IngestionResult(BaseModel):
    nb_pdf_traites: int
    nb_chunks: int


class ChatQuestion(BaseModel):
    question: str


class ChatResponse(BaseModel):
    reponse: str
    sources: list[str]


class TuteurStatus(BaseModel):
    pret: bool


class ResumeResponse(BaseModel):
    resume: str


class QuizQuestionProposee(BaseModel):
    texte: str
    choix: list[str]
    reponse_correcte: int
    explication: Optional[str] = None


class GenerateQuizRequest(BaseModel):
    nb_questions: int = 5


class ExtractionPDFResponse(BaseModel):
    texte: str


class ChatLibreRequest(BaseModel):
    question: str
    contexte: str | None = None


class ResumerTexteRequest(BaseModel):
    texte: str


class GenerateQuizTexteRequest(BaseModel):
    texte: str
    nb_questions: int = 5


# ─── Correction de Quiz ─────────────────────────────────────────────────────

class CorrectionQuizRequest(BaseModel):
    questions: list[dict]
    reponses: list[int]


class CorrectionQuizItem(BaseModel):
    numero: int
    texte: str
    choix: list[str]
    reponse_utilisateur: int
    reponse_correcte: int
    est_correct: bool
    explication: str = ""


class CorrectionQuizResponse(BaseModel):
    score: int
    total: int
    pourcentage: float
    corrections: list[CorrectionQuizItem]
    message: str


# ─── Historique des Quiz dans le Chat IA ────────────────────────────────────

class CorrectionQuizItemSimple(BaseModel):
    """Une correction — stockée en JSON + utilisée pour le message dans le chat."""
    numero: int
    texte: str
    choix: list[str]
    reponse_utilisateur: int
    reponse_correcte: int
    est_correct: bool
    explication: str = ""


class SaveQuizResultRequest(BaseModel):
    """Sauvegarde un résultat de quiz (table + message dans la conversation)."""
    score: int
    total: int
    pourcentage: float
    corrections: list[CorrectionQuizItemSimple]
    message: str = ""
    # Optionnels — conservés pour rétrocompatibilité, non utilisés par save_quiz_result
    questions: list[dict] | None = None
    reponses: list[int] | None = None


class QuizResultRead(BaseModel):
    """Un résultat de quiz renvoyé par GET /quiz-results."""
    id: str
    session_id: str | None = None
    session_titre: str | None = None
    created_at: str
    score: int
    total: int
    pourcentage: float
    corrections: list[dict]
    message: str | None = None