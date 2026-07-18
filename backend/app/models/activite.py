import enum
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import String, Text, Enum, Integer, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID

from app.database.base import Base


class TypeActivite(str, enum.Enum):
    QUIZ = "quiz"
    EXERCICE = "exercice"
    PROJET = "projet"
    EXAMEN = "examen"


class Activite(Base):
    __tablename__ = "activites"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    titre: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[TypeActivite] = mapped_column(Enum(TypeActivite), nullable=False)
    consigne: Mapped[str] = mapped_column(Text, nullable=True)
    cours_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("cours.id"), nullable=False)

    questions: Mapped[list["Question"]] = relationship(back_populates="activite", cascade="all, delete-orphan")
    cours: Mapped["Cours"] = relationship(back_populates="activites")


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    texte: Mapped[str] = mapped_column(Text, nullable=False)
    choix: Mapped[list] = mapped_column(JSON, nullable=False)  # ex: ["Paris", "Lyon", "Marseille"]
    reponse_correcte: Mapped[int] = mapped_column(Integer, nullable=False)  # index dans `choix`
    activite_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("activites.id"), nullable=False)

    activite: Mapped["Activite"] = relationship(back_populates="questions")


class Soumission(Base):
    __tablename__ = "soumissions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    activite_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("activites.id"), nullable=False)
    reponses: Mapped[Optional[list]] = mapped_column(JSON, nullable=True)  # ex: [1, 0, 2] pour un quiz
    contenu_texte: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # pour exercice/projet
    score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    feedback: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    corrected_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    activite: Mapped["Activite"] = relationship()