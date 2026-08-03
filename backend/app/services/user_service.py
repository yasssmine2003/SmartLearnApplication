from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from app.repositories.user_repository import UserRepository
from app.repositories.agence_repository import AgenceRepository
from app.schemas.user import UserCreate, UserUpdate
from app.core.security import hash_password


class UserService:
    def __init__(self, db: Session):
        self.repository = UserRepository(db)
        self.agence_repository = AgenceRepository(db)

    def create_user(self, data: UserCreate) -> User:
        if self.repository.get_by_email(data.email):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Email déjà utilisé.")

        if not data.agence_id:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "Une agence est obligatoire.",
            )
        agence = self.agence_repository.get_by_id(data.agence_id)
        if not agence:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Agence introuvable.")

        user = User(
            email=data.email,
            full_name=data.full_name,
            hashed_password=hash_password(data.password),
            role=data.role,
            agence_id=data.agence_id,
        )
        return self.repository.create(user)

    def get_user(self, user_id: UUID) -> User:
        user = self.repository.get_by_id(user_id)
        if not user:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Utilisateur introuvable.")
        return user

    def update_user(self, user_id: UUID, data: UserUpdate) -> User:
        user = self.get_user(user_id)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(user, field, value)
        return self.repository.update(user)

    def delete_user(self, user_id: UUID) -> User:
        user = self.get_user(user_id)
        return self.repository.soft_delete(user)

    def list_users(self, current_user: User, skip: int, limit: int, role: UserRole | None, search: str | None):
        agence_filter = None
        if current_user.role == UserRole.RESPONSABLE:
            agence_filter = current_user.agence_id
        return self.repository.list_users(skip, limit, role, search, agence_filter)