from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_role
from app.database.session import get_db
from app.models.user import User, UserRole
from app.schemas.user import UserCreate, UserRead, UserUpdate, PaginatedUsers
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["Users"])


@router.post("/", response_model=UserRead, status_code=201
             #,dependencies=[Depends(require_role(UserRole.ADMIN))]
             )
def create_user(data: UserCreate, db: Session = Depends(get_db)):
    return UserService(db).create_user(data)


@router.get("/", response_model=PaginatedUsers
            #, dependencies=[Depends(require_role(UserRole.ADMIN, UserRole.RESPONSABLE))]
            )
def list_users(
    skip: int = 0,
    limit: int = Query(default=20, le=100),
    role: Optional[UserRole] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    users, total = UserService(db).list_users(current_user, skip, limit, role, search)
    return PaginatedUsers(items=users, total=total, skip=skip, limit=limit)


@router.get("/{user_id}", response_model=UserRead)
def get_user(user_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return UserService(db).get_user(user_id)


@router.patch("/{user_id}", response_model=UserRead, dependencies=[Depends(require_role(UserRole.ADMIN))])
def update_user(user_id: UUID, data: UserUpdate, db: Session = Depends(get_db)):
    return UserService(db).update_user(user_id, data)


@router.delete("/{user_id}", response_model=UserRead, dependencies=[Depends(require_role(UserRole.ADMIN))])
def delete_user(user_id: UUID, db: Session = Depends(get_db)):
    return UserService(db).delete_user(user_id)