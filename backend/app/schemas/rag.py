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
