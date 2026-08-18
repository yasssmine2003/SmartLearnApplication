import enum
import uuid
from datetime import datetime

from sqlalchemy import String, Text, Integer, JSON, Enum, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID

from app.database.base import Base


class CategorieBadge(str, enum.Enum):
    COURS = "cours"
    FORMATION = "formation"
    QUIZ = "quiz"
    PERFORMANCE = "performance"
    CERTIFICAT = "certificat"


class Badge(Base):
    """Catalogue des badges de motivation disponibles."""
    __tablename__ = "badges"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    code: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    nom: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=True)
    emoji: Mapped[str] = mapped_column(String(20), nullable=False, default="🏅")
    categorie: Mapped[CategorieBadge] = mapped_column(
        Enum(CategorieBadge, values_callable=lambda e: [m.value for m in e]),
        nullable=False,
    )

    # Critère d'attribution sous forme de JSON structuré, ex :
    # {"type": "premier_cours"}, {"type": "nb_cours", "seuil": 10},
    # {"type": "formation_terminee"}, {"type": "certificat"}, ...
    criteres: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)


class BadgeObtenu(Base):
    """Attribution d'un badge à un apprenant."""
    __tablename__ = "badges_obtenus"
    __table_args__ = (
        UniqueConstraint("user_id", "badge_id", name="uq_user_badge"),
    )

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    badge_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("badges.id"), nullable=False)
    obtenu_le: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    badge: Mapped["Badge"] = relationship()
    user: Mapped["User"] = relationship()

