from uuid import UUID

from sqlalchemy.orm import Session

from app.models.chat_ia import ChatIASession, ChatIAMessage, RoleMessageIA


class ChatIARepository:
    def __init__(self, db: Session):
        self.db = db

    def create_session(self, user_id: UUID, formation_id: UUID | None) -> ChatIASession:
        session = ChatIASession(user_id=user_id, formation_id=formation_id)
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return session

    def get_session(self, session_id: UUID):
        return self.db.query(ChatIASession).filter(ChatIASession.id == session_id).first()

    def list_for_user(self, user_id: UUID):
        return (
            self.db.query(ChatIASession)
            .filter(ChatIASession.user_id == user_id)
            .order_by(ChatIASession.created_at.desc())
            .all()
        )

    def add_message(self, session_id: UUID, role: RoleMessageIA, contenu: str) -> ChatIAMessage:
        message = ChatIAMessage(session_id=session_id, role=role, contenu=contenu)
        self.db.add(message)
        self.db.commit()
        self.db.refresh(message)
        return message

    def get_recent_messages(self, session_id: UUID, limit: int = 10):
        """Les N derniers messages, dans l'ordre chronologique — sert de mémoire au LLM."""
        messages = (
            self.db.query(ChatIAMessage)
            .filter(ChatIAMessage.session_id == session_id)
            .order_by(ChatIAMessage.created_at.desc())
            .limit(limit)
            .all()
        )
        return list(reversed(messages))  # remis dans l'ordre chronologique

    def set_titre_if_empty(self, session: ChatIASession, titre: str):
        if not session.titre:
            session.titre = titre[:60]
            self.db.commit()
    def update_titre(self, session: ChatIASession, titre: str) -> ChatIASession:
        session.titre = (titre or "").strip()[:60] or None
        self.db.commit()
        self.db.refresh(session)
        return session

    def delete_session(self, session: ChatIASession) -> None:
        self.db.delete(session)  # cascade sur les messages (déjà configuré)
        self.db.commit()