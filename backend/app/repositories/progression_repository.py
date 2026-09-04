from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.progression import Inscription, CoursProgression


class ProgressionRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_inscription(self, user_id: UUID, formation_id: UUID) -> Optional[Inscription]:
        return (
            self.db.query(Inscription)
            .filter(Inscription.user_id == user_id, Inscription.formation_id == formation_id)
            .first()
        )

    def create_inscription(self, inscription: Inscription) -> Inscription:
        self.db.add(inscription)
        self.db.commit()
        self.db.refresh(inscription)
        return inscription

    def update_inscription(self, inscription: Inscription) -> Inscription:
        self.db.commit()
        self.db.refresh(inscription)
        return inscription

    def get_completed_cours_ids(self, user_id: UUID, cours_ids: list[UUID]) -> set[UUID]:
        rows = (
            self.db.query(CoursProgression.cours_id)
            .filter(
                CoursProgression.user_id == user_id,
                CoursProgression.cours_id.in_(cours_ids),
                CoursProgression.is_complete.is_(True),
            )
            .all()
        )
        return {row[0] for row in rows}

    def get_or_create_cours_progression(self, user_id: UUID, cours_id: UUID) -> CoursProgression:
        progression = (
            self.db.query(CoursProgression)
            .filter(CoursProgression.user_id == user_id, CoursProgression.cours_id == cours_id)
            .first()
        )
        if not progression:
            progression = CoursProgression(user_id=user_id, cours_id=cours_id, is_complete=False)
            self.db.add(progression)
            self.db.commit()
            self.db.refresh(progression)
        return progression

    def mark_complete(self, progression: CoursProgression) -> CoursProgression:
        from datetime import datetime, timezone
        progression.is_complete = True
        progression.completed_at = datetime.now(timezone.utc)
        self.db.commit()
        self.db.refresh(progression)
        return progression
    def list_mes_formations(self, user_id):
        from app.models.formation import Formation
        return (
        self.db.query(Formation.id, Formation.titre, Inscription.progression_percent)
        .join(Inscription, Inscription.formation_id == Formation.id)
        .filter(Inscription.user_id == user_id)
        .all()
    )