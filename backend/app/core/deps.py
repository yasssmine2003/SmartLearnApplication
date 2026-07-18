from uuid import UUID

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.security import decode_token
from app.database.session import get_db
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.models.user import UserRole
from app.core.storage import StorageService, get_storage_service as _get_storage_service
from typing import Optional
from fastapi import Request
from app.core.email import EmailService, get_email_service as _get_email_service

def get_email(): 
    return _get_email_service()
def get_storage() -> StorageService:
    return _get_storage_service()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Impossible de valider les identifiants.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        raise credentials_exception

    user_id = payload.get("sub")
    if user_id is None:
        raise credentials_exception

    user = UserRepository(db).get_by_id(UUID(user_id))
    if user is None or not user.is_active:
        raise credentials_exception

    return user



def require_role(*allowed_roles: UserRole):
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Vous n'avez pas les permissions nécessaires.",
            )
        return current_user

    return role_checker
def get_current_user_for_media(
    request: Request,
    token: Optional[str] = None,
    db: Session = Depends(get_db),
) -> User:
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header.split(" ", 1)[1]

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED, detail="Impossible de valider les identifiants."
    )
    if not token:
        raise credentials_exception

    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        raise credentials_exception

    user = UserRepository(db).get_by_id(UUID(payload.get("sub")))
    if user is None or not user.is_active:
        raise credentials_exception
    return user