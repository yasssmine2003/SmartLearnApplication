from typing import Optional
from uuid import UUID

from sqlalchemy import func, or_, and_
from sqlalchemy.orm import Session

from app.models.conversation import Conversation, Message
from app.models.user import User
from app.models.formation import Formation


class ConversationRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_or_create(self, formateur_id: UUID, apprenant_id: UUID, formation_id: UUID) -> Conversation:
        conv = (
            self.db.query(Conversation)
            .filter(
                Conversation.formateur_id == formateur_id,
                Conversation.apprenant_id == apprenant_id,
                Conversation.formation_id == formation_id,
            )
            .first()
        )
        if conv:
            return conv

        conv = Conversation(formateur_id=formateur_id, apprenant_id=apprenant_id, formation_id=formation_id)
        self.db.add(conv)
        self.db.commit()
        self.db.refresh(conv)
        return conv

    def get_by_id(self, conversation_id: UUID) -> Optional[Conversation]:
        return self.db.query(Conversation).filter(Conversation.id == conversation_id).first()

    def list_for_user(self, user_id: UUID) -> list[dict]:
        convs = (
            self.db.query(Conversation)
            .filter(or_(Conversation.formateur_id == user_id, Conversation.apprenant_id == user_id))
            .all()
        )

        result = []
        for conv in convs:
            autre_id = conv.apprenant_id if conv.formateur_id == user_id else conv.formateur_id
            autre_user = self.db.query(User).filter(User.id == autre_id).first()
            formation = self.db.query(Formation).filter(Formation.id == conv.formation_id).first()

            dernier = (
                self.db.query(Message)
                .filter(Message.conversation_id == conv.id)
                .order_by(Message.envoye_le.desc())
                .first()
            )
            non_lus = (
                self.db.query(func.count(Message.id))
                .filter(
                    Message.conversation_id == conv.id,
                    Message.sender_id != user_id,
                    Message.lu.is_(False),
                )
                .scalar()
            )

            result.append({
                "id": conv.id,
                "autre_participant_nom": autre_user.full_name if autre_user else "Utilisateur",
                "formation_titre": formation.titre if formation else "Formation",
                "dernier_message": dernier.contenu if dernier else None,
                "dernier_message_le": dernier.envoye_le if dernier else None,
                "non_lus": non_lus or 0,
            })

        result.sort(key=lambda c: c["dernier_message_le"] or conv.created_at, reverse=True)
        return result

    def add_message(self, message: Message) -> Message:
        self.db.add(message)
        self.db.commit()
        self.db.refresh(message)
        return message

    def list_messages(self, conversation_id: UUID) -> list[Message]:
        return (
            self.db.query(Message)
            .filter(Message.conversation_id == conversation_id)
            .order_by(Message.envoye_le)
            .all()
        )

    def mark_as_read(self, conversation_id: UUID, reader_id: UUID) -> None:
        self.db.query(Message).filter(
            Message.conversation_id == conversation_id,
            Message.sender_id != reader_id,
            Message.lu.is_(False),
        ).update({"lu": True})
        self.db.commit()