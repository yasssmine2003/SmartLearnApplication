import enum
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import String, Integer, Float, DateTime, Enum, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID

from app.database.base import Base


class TypeEvaluation(str, enum.Enum):
    FIN_MODULE = "fin_module"
    FINALE = "finale"


class Evaluation(Base):
    __tablename__ = "evaluations"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    titre: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[TypeEvaluation] = mapped_column(Enum(TypeEvaluation), nullable=False)
    seuil_reussite: Mapped[float] = mapped_column(Float, default=60.0)
    formation_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("formations.id"), nullable=False)
    module_id: Mapped[Optional[uuid.UUID]] = mapped_column(UUID(as_uuid=True), ForeignKey("modules.id"), nullable=True)

    formation: Mapped["Formation"] = relationship()
    module: Mapped[Optional["Module"]] = relationship()
    questions: Mapped[list["EvaluationQuestion"]] = relationship(back_populates="evaluation", cascade="all, delete-orphan")


class EvaluationQuestion(Base):
    __tablename__ = "evaluation_questions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    texte: Mapped[str] = mapped_column(String, nullable=False)
    choix: Mapped[list] = mapped_column(JSON, nullable=False)
    reponse_correcte: Mapped[int] = mapped_column(Integer, nullable=False)
    evaluation_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("evaluations.id"), nullable=False)

    evaluation: Mapped["Evaluation"] = relationship(back_populates="questions")


class EvaluationSoumission(Base):
    __tablename__ = "evaluation_soumissions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    evaluation_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("evaluations.id"), nullable=False)
    reponses: Mapped[list] = mapped_column(JSON, nullable=False)
    score: Mapped[float] = mapped_column(Float, nullable=False)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    evaluation: Mapped["Evaluation"] = relationship()