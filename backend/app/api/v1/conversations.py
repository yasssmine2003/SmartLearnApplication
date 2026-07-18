from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_email
from app.core.email import EmailService
from app.database.session import get_db
from app.models.user import User
from app.schemas.conversation import ConversationRead, ConversationSummary, MessageCreate, MessageRead
from app.services.conversation_service import ConversationService
from app.repositories.conversation_repository import ConversationRepository

router = APIRouter(prefix="/conversations", tags=["Messagerie"])
from fastapi import File, Form, UploadFile
from app.core.deps import get_current_user_for_media, get_storage
from app.core.storage import StorageService

def get_conversation_service(db=Depends(get_db), email=Depends(get_email), storage: StorageService = Depends(get_storage)):
    return ConversationService(db, email, storage)

@router.post("/{conversation_id}/messages/upload", response_model=MessageRead, status_code=201)
def upload_chat_file(
    conversation_id: UUID, file: UploadFile = File(...),
    service: ConversationService = Depends(get_conversation_service),
    current_user: User = Depends(get_current_user),
):
    return service.send_file(conversation_id, file, current_user)


@router.post("/{conversation_id}/messages/zoom", response_model=MessageRead, status_code=201)
def send_zoom(
    conversation_id: UUID, url: str = Form(...),
    service: ConversationService = Depends(get_conversation_service),
    current_user: User = Depends(get_current_user),
):
    return service.send_zoom_link(conversation_id, url, current_user)


@router.get("/messages/{message_id}/download")
def download_chat_file(
    message_id: UUID, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage),
    current_user: User = Depends(get_current_user_for_media),
):
    from app.models.conversation import Message
    message = db.query(Message).filter(Message.id == message_id).first()
    if not message or not message.fichier_url:
        raise HTTPException(404, "Fichier introuvable.")
    conversation = ConversationRepository(db).get_by_id(message.conversation_id)
    if current_user.id not in (conversation.formateur_id, conversation.apprenant_id):
        raise HTTPException(403, "Accès refusé.")
    from fastapi.responses import FileResponse
    return FileResponse(path=storage.get_absolute_path(message.fichier_url), filename=message.fichier_nom)

def get_conversation_service(
    db: Session = Depends(get_db),
    email: EmailService = Depends(get_email)
) -> ConversationService:
    return ConversationService(db, email)


@router.post("/formations/{formation_id}/start", response_model=ConversationRead)
def start_conversation(
    formation_id: UUID,
    service: ConversationService = Depends(get_conversation_service),
    current_user: User = Depends(get_current_user),
):
    return service.start_conversation(formation_id, current_user)


@router.get("/", response_model=list[ConversationSummary])
def list_conversations(
    service: ConversationService = Depends(get_conversation_service),
    current_user: User = Depends(get_current_user),
):
    return service.list_conversations(current_user)


@router.get("/{conversation_id}/messages", response_model=list[MessageRead])
def get_messages(
    conversation_id: UUID,
    service: ConversationService = Depends(get_conversation_service),
    current_user: User = Depends(get_current_user),
):
    return service.get_messages(conversation_id, current_user)


@router.post("/{conversation_id}/messages", response_model=MessageRead, status_code=201)
def send_message(
    conversation_id: UUID,
    data: MessageCreate,
    service: ConversationService = Depends(get_conversation_service),
    current_user: User = Depends(get_current_user),
):
    return service.send_message(conversation_id, data, current_user)
@router.post("/formations/{formation_id}/apprenants/{apprenant_id}/start", response_model=ConversationRead)
def start_conversation_formateur(
    formation_id: UUID, apprenant_id: UUID,
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user),
):
    return ConversationService(db).start_conversation_as_formateur(formation_id, apprenant_id, current_user)