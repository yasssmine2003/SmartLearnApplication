from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.agence import Agence
from app.models.user import User, UserRole
from app.repositories.agence_repository import AgenceRepository
from app.schemas.agence import AgenceCreate, AgenceUpdate, AgenceStats


class AgenceService:
    def __init__(self, db: Session):
        self.repository = AgenceRepository(db)

    def create_agence(self, data: AgenceCreate) -> Agence:
        agence = Agence(**data.model_dump())
        return self.repository.create(agence)

    def get_agence(self, agence_id: UUID) -> Agence:
        agence = self.repository.get_by_id(agence_id)
        if not agence:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Agence introuvable.")
        return agence

    def list_agences(self, skip: int, limit: int):
        return self.repository.list_all(skip, limit)

    def update_agence(self, agence_id: UUID, data: AgenceUpdate) -> Agence:
        agence = self.get_agence(agence_id)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(agence, field, value)
        return self.repository.update(agence)

    def delete_agence(self, agence_id: UUID) -> None:
        agence = self.get_agence(agence_id)
        try:
            self.repository.delete(agence)
        except IntegrityError:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "Impossible de supprimer : des utilisateurs sont encore rattachés à cette agence.",
            )

    def get_stats(self, agence_id: UUID) -> AgenceStats:
        self.get_agence(agence_id)  # 404 si l'agence n'existe pas
        counts = self.repository.count_users_by_role(agence_id)
        return AgenceStats(
            total_users=sum(counts.values()),
            total_responsables=counts.get(UserRole.RESPONSABLE.value, 0),
            total_formateurs=counts.get(UserRole.FORMATEUR.value, 0),
            total_apprenants=counts.get(UserRole.APPRENANT.value, 0),
        )

    def assign_user(self, agence_id: UUID, user_id: UUID, db: Session) -> User:
        self.get_agence(agence_id)  # vérifie que l'agence existe
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Utilisateur introuvable.")
        user.agence_id = agence_id
        db.commit()
        db.refresh(user)
        return user