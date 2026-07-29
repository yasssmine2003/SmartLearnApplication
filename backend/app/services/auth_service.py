from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.token import TokenPair
from app.schemas.user import UserCreate


class AuthService:
    def __init__(self, db: Session):
        self.repository = UserRepository(db)

    def register(self, data: UserCreate) -> User:
        existing_user = self.repository.get_by_email(data.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Un utilisateur avec cet email existe déjà.",
            )

        user = User(
            email=data.email,
            full_name=data.full_name,
            hashed_password=hash_password(data.password),
            role=data.role,
        )
        return self.repository.create(user)

    def authenticate(self, email: str, password: str) -> User:
        user = self.repository.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email ou mot de passe incorrect.",
            )
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Ce compte est désactivé.",
            )
        return user

    def create_token_pair(self, user: User) -> TokenPair:
        payload = {"sub": str(user.id), "role": user.role.value}
        return TokenPair(
            access_token=create_access_token(payload),
            refresh_token=create_refresh_token(payload),
        )

    def refresh_access_token(self, refresh_token: str) -> TokenPair:
        payload = decode_token(refresh_token)
        if not payload or payload.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh token invalide ou expiré.",
            )

        user_id = UUID(payload["sub"])
        user = self.repository.get_by_id(user_id)
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Utilisateur introuvable ou désactivé.",
            )

        return self.create_token_pair(user)

    def update_profile(self, user: User, data) -> User:
        if data.full_name is not None:
            user.full_name = data.full_name
        if data.bio is not None:
            user.bio = data.bio
        if data.phone is not None:
            user.phone = data.phone
        if data.preferences is not None:
            user.preferences = data.preferences
        self.repository.update(user)
        return user

    def change_password(self, user: User, data) -> None:
        if not verify_password(data.ancien_mot_de_passe, user.hashed_password):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Ancien mot de passe incorrect.")
        if len(data.nouveau_mot_de_passe) < 8:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Le nouveau mot de passe doit faire au moins 8 caractères.")
        user.hashed_password = hash_password(data.nouveau_mot_de_passe)
        self.repository.update(user)

    def delete_account(self, user: User) -> None:
        self.repository.soft_delete(user)
