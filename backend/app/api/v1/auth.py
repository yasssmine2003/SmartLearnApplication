from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.user import User, LoginHistory
from app.schemas.user import LoginHistoryRead
from app.schemas.token import TokenPair, TokenRefreshRequest
from app.schemas.user import UserCreate, UserLogin, UserRead, ProfileUpdate, PasswordChange
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(data: UserCreate, db: Session = Depends(get_db)):
    service = AuthService(db)
    user = service.register(data)
    return user


@router.post("/login", response_model=TokenPair)
def login(data: UserLogin, db: Session = Depends(get_db)):
    service = AuthService(db)
    user = service.authenticate(data.email, data.password)
    return service.create_token_pair(user)


@router.post("/refresh", response_model=TokenPair)
def refresh(data: TokenRefreshRequest, db: Session = Depends(get_db)):
    service = AuthService(db)
    return service.refresh_access_token(data.refresh_token)


@router.get("/me", response_model=UserRead)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.post("/heartbeat", response_model=UserRead)
def heartbeat(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return AuthService(db).mark_online(current_user)

@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    AuthService(db).logout(current_user)

@router.get("/login-history", response_model=list[LoginHistoryRead])
def login_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return (db.query(LoginHistory).filter(LoginHistory.user_id == current_user.id)
            .order_by(LoginHistory.login_at.desc()).limit(10).all())


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
def delete_my_account(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    AuthService(db).delete_account(current_user)


@router.patch("/me", response_model=UserRead)
def update_my_profile(data: ProfileUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return AuthService(db).update_profile(current_user, data)


@router.patch("/me/password", status_code=204)
def change_my_password(data: PasswordChange, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    AuthService(db).change_password(current_user, data)
