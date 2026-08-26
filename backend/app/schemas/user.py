import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, ConfigDict, Field

from app.models.user import UserRole


class UserBase(BaseModel):
    email: EmailStr
    full_name: str


class UserCreate(UserBase):
    password: str
    role: UserRole = UserRole.APPRENANT
    agence_id: Optional[uuid.UUID] = None


class UserRead(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    role: UserRole
    is_active: bool
    created_at: datetime
    agence_id: Optional[uuid.UUID] = None
    bio: Optional[str] = None
    phone: Optional[str] = None
    age: Optional[int] = None
    preferences: Optional[dict] = None
    is_online: bool = False
    last_seen_at: Optional[datetime] = None
    last_login_at: Optional[datetime] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
    agence_id: Optional[uuid.UUID] = None


class PaginatedUsers(BaseModel):
    items: list[UserRead]
    total: int
    skip: int
    limit: int

class LoginHistoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    login_at: datetime
    logout_at: Optional[datetime] = None
class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    phone: Optional[str] = None
    age: Optional[int] = Field(default=None, ge=0, le=120)
    preferences: Optional[dict] = None


class PasswordChange(BaseModel):
    ancien_mot_de_passe: str
    nouveau_mot_de_passe: str
