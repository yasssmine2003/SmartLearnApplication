from pydantic import BaseModel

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
    explication: str

class CorrectionQuizResponse(BaseModel):
    score: int
    total: int
    pourcentage: float
    corrections: list[CorrectionQuizItem]
    message: str


# ─── Historique des Quiz dans le Chat IA ────────────────────────────────────

class CorrectionQuizItemSimple(BaseModel):
    """Une correction sans question_id UUID — pour stockage JSON."""
    numero: int
    texte: str
    choix: list[str]
    reponse_utilisateur: int
    reponse_correcte: int
    est_correct: bool
    explication: str


class SaveQuizResultRequest(BaseModel):
    """Requête pour sauvegarder un résultat de quiz dans l'historique de chat."""
    questions: list[dict]
    reponses: list[int]
    score: int
    total: int
    pourcentage: float
    corrections: list[CorrectionQuizItemSimple]
    message: str


class QuizResultRead(BaseModel):
    """Un résultat de quiz stocké dans l'historique."""
    session_id: str
    session_titre: str | None = None
    created_at: str
    questions: list[dict]
    reponses: list[int]
    score: int
    total: int
    pourcentage: float
    corrections: list[dict]
    message: str
