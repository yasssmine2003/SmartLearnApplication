from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_storage
from app.core.storage import StorageService
from app.database.session import get_db
from app.models.user import User
from app.schemas.rag import (
    ChatQuestion,
    ChatResponse,
    CorrectionQuizRequest,
    CorrectionQuizResponse,
    GenerateQuizRequest,
    IngestionResult,
    QuizQuestionProposee,
    ResumeResponse,
    TuteurStatus,
)
from app.services.ingestion_service import IngestionService
from app.services.rag_service import RAGService
from fastapi import File, UploadFile
from app.schemas.rag import (
    ExtractionPDFResponse, ChatLibreRequest, ChatResponse,
    ResumerTexteRequest, ResumeResponse, GenerateQuizTexteRequest, QuizQuestionProposee,
    SaveQuizResultRequest, QuizResultRead,
)
from app.schemas.chat_ia import ChatIASessionCreate, ChatIASessionRead, ChatIAMessageRead, NewSessionMessage, ChatIASessionRename
from app.repositories.chat_ia_repository import ChatIARepository

router = APIRouter(prefix="/tuteur-ia", tags=["Tuteur IA"])
@router.post("/extraire-pdf", response_model=ExtractionPDFResponse)
def extraire_pdf(file: UploadFile = File(...), db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    texte = RAGService(db, storage).extraire_texte_pdf(file)
    return ExtractionPDFResponse(texte=texte)


@router.post("/chat-libre", response_model=ChatResponse)
def chat_libre(data: ChatLibreRequest, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    result = RAGService(db, storage).chat_libre(data.question, data.contexte)
    return ChatResponse(reponse=result["reponse"], sources=[])


@router.post("/resumer-texte", response_model=ResumeResponse)
def resumer_texte(data: ResumerTexteRequest, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    return RAGService(db, storage).resumer_texte(data.texte)


@router.post("/generer-quiz-texte", response_model=list[QuizQuestionProposee])
def generer_quiz_texte(data: GenerateQuizTexteRequest, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    return RAGService(db, storage).generer_quiz_depuis_texte(data.texte, data.nb_questions)



@router.post("/formations/{formation_id}/activer", response_model=IngestionResult)
def activer_tuteur(formation_id: UUID, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    return IngestionService(db, storage).ingest_formation(formation_id, current_user)


@router.get("/formations/{formation_id}/statut", response_model=TuteurStatus)
def statut_tuteur(formation_id: UUID, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    return TuteurStatus(pret=IngestionService(db, storage).is_ready(formation_id))


@router.post("/formations/{formation_id}/chat", response_model=ChatResponse)
def chat(formation_id: UUID, data: ChatQuestion, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    return RAGService(db, storage).ask(formation_id, data.question, current_user)


@router.get("/cours/{cours_id}/resume", response_model=ResumeResponse)
def resume_cours(cours_id: UUID, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    return RAGService(db, storage).resume_cours(cours_id, current_user)


@router.post("/cours/{cours_id}/generer-quiz", response_model=list[QuizQuestionProposee])
def generer_quiz(cours_id: UUID, data: GenerateQuizRequest, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    return RAGService(db, storage).generate_quiz(cours_id, data.nb_questions, current_user)
@router.post("/sessions", response_model=ChatIASessionRead, status_code=201)
def create_session(data: ChatIASessionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ChatIARepository(db).create_session(current_user.id, data.formation_id)


@router.get("/sessions", response_model=list[ChatIASessionRead])
def list_sessions(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ChatIARepository(db).list_for_user(current_user.id)


@router.get("/sessions/{session_id}/messages", response_model=list[ChatIAMessageRead])
def get_session_messages(session_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    session = ChatIARepository(db).get_session(session_id)
    if not session or session.user_id != current_user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Session introuvable.")
    return session.messages


@router.post("/sessions/{session_id}/message")
def send_session_message(session_id: UUID, data: NewSessionMessage, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage), current_user: User = Depends(get_current_user)):
    return RAGService(db, storage).send_session_message(session_id, data.question, data.contexte, current_user)


@router.post("/corriger-quiz", response_model=CorrectionQuizResponse)
def corriger_quiz(
    data: CorrectionQuizRequest,
    db: Session = Depends(get_db),
    storage: StorageService = Depends(get_storage),
    current_user: User = Depends(get_current_user),
):
    rag = RAGService(db, storage)
    result = rag.corriger_quiz(
        questions=data.questions,
        reponses_utilisateur=data.reponses,
    )

    return CorrectionQuizResponse(**result)


@router.post("/sessions/{session_id}/save-quiz-result")
def save_quiz_result(
    session_id: UUID,
    data: SaveQuizResultRequest,
    db: Session = Depends(get_db),
    storage: StorageService = Depends(get_storage),
    current_user: User = Depends(get_current_user),
):
    """Sauvegarde le résultat d'un quiz dans l'historique de la session."""
    return RAGService(db, storage).save_quiz_result(session_id, data, current_user)


@router.get("/quiz-results")
def get_quiz_results(
    db: Session = Depends(get_db),
    storage: StorageService = Depends(get_storage),
    current_user: User = Depends(get_current_user),
):
    """Récupère l'historique des quiz complétés par l'utilisateur."""
    return RAGService(db, storage).get_user_quiz_results(current_user)
@router.patch("/sessions/{session_id}", response_model=ChatIASessionRead)
def rename_session(
    session_id: UUID,
    data: ChatIASessionRename,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = ChatIARepository(db)
    session = repo.get_session(session_id)
    if not session or session.user_id != current_user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Session introuvable.")
    return repo.update_titre(session, data.titre)
@router.delete("/sessions/{session_id}", status_code=204)
def delete_session(
    session_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = ChatIARepository(db)
    session = repo.get_session(session_id)
    if not session or session.user_id != current_user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Session introuvable.")
    repo.delete_session(session)