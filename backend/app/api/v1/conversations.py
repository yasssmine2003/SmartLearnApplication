from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_email
from app.core.email import EmailService
from app.database.session import get_db
from app.models.user import User
from app.schemas.conversation import ConversationRead, ConversationSummary, MessageCreate, MessageRead
from app.services.conversation_service import ConversationService

router = APIRouter(prefix="/conversations", tags=["Messagerie"])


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