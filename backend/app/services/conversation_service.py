from pathlib import Path
from uuid import UUID

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.email import EmailService
from app.core.storage import StorageService
from app.models.conversation import Message
from app.models.notification import TypeNotification
from app.models.progression import Inscription
from app.models.user import User, UserRole
from app.repositories.conversation_repository import ConversationRepository
from app.schemas.conversation import MessageCreate
from app.services.notification_service import NotificationService

CHAT_ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf", ".doc", ".docx", ".txt"}
CHAT_MAX_SIZE_MB = 15


class ConversationService:
    def __init__(self, db: Session, email_service: EmailService = None, storage: StorageService = None):
        self.db = db
        self.repository = ConversationRepository(db)
        self.notification_service = NotificationService(db, email_service) if email_service else None
        self.storage = storage

    def _check_participant(self, conversation, current_user: User):
        if current_user.id not in (conversation.formateur_id, conversation.apprenant_id):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Vous ne participez pas à cette conversation.")

    def _notify_other_participant(self, conversation, current_user: User, titre: str):
        if not self.notification_service:
            return
        destinataire_id = (
            conversation.apprenant_id if current_user.id == conversation.formateur_id else conversation.formateur_id
        )
        self.notification_service.notify(
            user_id=destinataire_id,
            type=TypeNotification.MESSAGE,
            titre=titre,
            lien=f"/messagerie?conversation={conversation.id}",
        )

    # ─── Démarrage de conversation ───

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

    def start_conversation_as_formateur(self, formation_id: UUID, apprenant_id: UUID, current_user: User):
        """Un formateur démarre une conversation avec un apprenant inscrit à l'une de ses formations."""
        from app.repositories.formation_repository import FormationRepository

        formation = FormationRepository(self.db).get_by_id(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")
        if current_user.role != UserRole.ADMIN and formation.formateur_id != current_user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Vous n'êtes pas propriétaire de cette formation.")

        inscription = (
            self.db.query(Inscription)
            .filter(Inscription.user_id == apprenant_id, Inscription.formation_id == formation_id)
            .first()
        )
        if not inscription:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Cet apprenant n'est pas inscrit à cette formation.")

        return self.repository.get_or_create(formation.formateur_id, apprenant_id, formation_id)

    # ─── Lecture ───

    def list_conversations(self, current_user: User):
        return self.repository.list_for_user(current_user.id)

    def get_messages(self, conversation_id: UUID, current_user: User):
        conversation = self.repository.get_by_id(conversation_id)
        if not conversation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation introuvable.")
        self._check_participant(conversation, current_user)

        self.repository.mark_as_read(conversation_id, current_user.id)
        return self.repository.list_messages(conversation_id)

    # ─── Envoi ───

    def send_message(self, conversation_id: UUID, data: MessageCreate, current_user: User) -> Message:
        conversation = self.repository.get_by_id(conversation_id)
        if not conversation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation introuvable.")
        self._check_participant(conversation, current_user)

        if not data.contenu.strip():
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Le message ne peut pas être vide.")

        message = Message(
            conversation_id=conversation_id,
            sender_id=current_user.id,
            type=data.type,
            contenu=data.contenu.strip(),
        )
        message = self.repository.add_message(message)

        self._notify_other_participant(conversation, current_user, f"Nouveau message de {current_user.full_name}")
        return message

    def send_file(self, conversation_id: UUID, file: UploadFile, current_user: User) -> Message:
        conversation = self.repository.get_by_id(conversation_id)
        if not conversation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation introuvable.")
        self._check_participant(conversation, current_user)

        if not self.storage:
            raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "Service de stockage non configuré.")

        extension = Path(file.filename).suffix.lower()
        if extension not in CHAT_ALLOWED_EXTENSIONS:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Type de fichier non autorisé : {extension}")

        file.file.seek(0, 2)
        taille = file.file.tell()
        file.file.seek(0)
        if taille > CHAT_MAX_SIZE_MB * 1024 * 1024:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Fichier trop volumineux (max {CHAT_MAX_SIZE_MB} Mo).")

        chemin, taille_reelle = self.storage.save(file.file, f"conversations/{conversation_id}", file.filename)
        is_image = extension in {".jpg", ".jpeg", ".png", ".gif", ".webp"}

        message = Message(
            conversation_id=conversation_id,
            sender_id=current_user.id,
            type="image" if is_image else "fichier",
            contenu=file.filename,
            fichier_url=chemin,
            fichier_nom=file.filename,
            fichier_taille=taille_reelle,
        )
        message = self.repository.add_message(message)

        self._notify_other_participant(conversation, current_user, f"{current_user.full_name} a partagé un fichier")
        return message

    def send_zoom_link(self, conversation_id: UUID, url: str, current_user: User) -> Message:
        conversation = self.repository.get_by_id(conversation_id)
        if not conversation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation introuvable.")
        self._check_participant(conversation, current_user)

        if not url.strip():
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Le lien ne peut pas être vide.")

        message = Message(
            conversation_id=conversation_id,
            sender_id=current_user.id,
            type="zoom",
            contenu=url.strip(),
        )
        message = self.repository.add_message(message)

        self._notify_other_participant(conversation, current_user, f"{current_user.full_name} a lancé un appel vidéo")
        return message