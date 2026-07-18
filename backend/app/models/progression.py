import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import Float, Boolean, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID

from app.database.base import Base


class Inscription(Base):
    __tablename__ = "inscriptions"
    __table_args__ = (UniqueConstraint("user_id", "formation_id", name="uq_user_formation"),)

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    formation_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("formations.id"), nullable=False)
    progression_percent: Mapped[float] = mapped_column(Float, default=0.0)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    formation: Mapped["Formation"] = relationship()


class CoursProgression(Base):
    __tablename__ = "cours_progressions"
    __table_args__ = (UniqueConstraint("user_id", "cours_id", name="uq_user_cours"),)

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    cours_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("cours.id"), nullable=False)
    is_complete: Mapped[bool] = mapped_column(Boolean, default=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)