import uuid
from datetime import datetime

from sqlalchemy import Text, Boolean, DateTime, ForeignKey, UniqueConstraint, Enum, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID

from app.database.base import Base


class Conversation(Base):
    __tablename__ = "conversations"
    __table_args__ = (
        UniqueConstraint("formateur_id", "apprenant_id", "formation_id", name="uq_conversation_participants"),
    )

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    formateur_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    apprenant_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    formation_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("formations.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    formateur: Mapped["User"] = relationship(foreign_keys=[formateur_id])
    apprenant: Mapped["User"] = relationship(foreign_keys=[apprenant_id])
    formation: Mapped["Formation"] = relationship()
    messages: Mapped[list["Message"]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan", order_by="Message.envoye_le"
    )

import enum
from typing import Optional
from sqlalchemy import Integer
class TypeMessage(str, enum.Enum):
    TEXTE = "texte"
    IMAGE = "image"
    FICHIER = "fichier"
    ZOOM = "zoom"
class Message(Base):
    __tablename__ = "messages"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    conversation_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("conversations.id"), nullable=False)
    sender_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    type: Mapped[TypeMessage] = mapped_column(Enum(TypeMessage), default=TypeMessage.TEXTE)
    contenu: Mapped[str] = mapped_column(Text, nullable=True)
    fichier_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    fichier_nom: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    fichier_taille: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    envoye_le: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    lu: Mapped[bool] = mapped_column(Boolean, default=False)

    conversation: Mapped["Conversation"] = relationship(back_populates="messages")
    sender: Mapped["User"] = relationship()