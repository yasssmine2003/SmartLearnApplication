from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.conversation import Message
from app.models.user import User, UserRole
from app.models.progression import Inscription
from app.repositories.conversation_repository import ConversationRepository
from app.schemas.conversation import MessageCreate
from app.core.email import EmailService
from app.services.notification_service import NotificationService
from app.models.notification import TypeNotification

class ConversationService:
    def __init__(self, db: Session, email_service: EmailService = None):
        self.db = db
        self.repository = ConversationRepository(db)
        self.notification_service = NotificationService(db, email_service) if email_service else None

    def _check_participant(self, conversation, current_user: User):
        if current_user.id not in (conversation.formateur_id, conversation.apprenant_id):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Vous ne participez pas à cette conversation.")

    def start_conversation(self, formation_id: UUID, current_user: User):
        """Un apprenant démarre une conversation avec le formateur d'une formation à laquelle il est inscrit."""
        from app.repositories.formation_repository import FormationRepository

        if current_user.role != UserRole.APPRENANT:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Seul un apprenant peut initier cette conversation.")

        inscription = (
            self.db.query(Inscription)
            .filter(Inscription.user_id == current_user.id, Inscription.formation_id == formation_id)
            .first()
        )
        if not inscription:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Tu dois être inscrit à cette formation.")

        formation = FormationRepository(self.db).get_by_id(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")

        return self.repository.get_or_create(formation.formateur_id, current_user.id, formation_id)

    def list_conversations(self, current_user: User):
        return self.repository.list_for_user(current_user.id)

    def get_messages(self, conversation_id: UUID, current_user: User):
        conversation = self.repository.get_by_id(conversation_id)
        if not conversation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation introuvable.")
        self._check_participant(conversation, current_user)

        self.repository.mark_as_read(conversation_id, current_user.id)
        return self.repository.list_messages(conversation_id)

    def send_message(self, conversation_id: UUID, data: MessageCreate, current_user: User) -> Message:
        conversation = self.repository.get_by_id(conversation_id)
        if not conversation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation introuvable.")
        self._check_participant(conversation, current_user)

        if not data.contenu.strip():
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Le message ne peut pas être vide.")

        message = Message(conversation_id=conversation_id, sender_id=current_user.id, contenu=data.contenu.strip())
        message = self.repository.add_message(message)

        # Notifie l'autre participant
        if self.notification_service:
            destinataire_id = (
                conversation.apprenant_id if current_user.id == conversation.formateur_id else conversation.formateur_id
            )
            self.notification_service.notify(
                user_id=destinataire_id, type=TypeNotification.MESSAGE,
                titre=f"Nouveau message de {current_user.full_name}",
                contenu=data.contenu.strip()[:100],
                lien=f"/messagerie?conversation={conversation_id}",
            )

        return message