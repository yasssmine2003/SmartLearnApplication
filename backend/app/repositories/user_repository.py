from typing import Optional
from uuid import UUID

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from datetime import datetime, timedelta, timezone



class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, user_id: UUID) -> Optional[User]:
        return self.db.query(User).filter(User.id == user_id).first()

    def get_by_email(self, email: str) -> Optional[User]:
        return self.db.query(User).filter(User.email == email).first()

    def create(self, user: User) -> User:
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def update(self, user: User) -> User:
        self.db.commit()
        self.db.refresh(user)
        return user

    def soft_delete(self, user: User) -> User:
        user.is_active = False
        return self.update(user)

    def list_users(
    self,
    skip: int = 0,
    limit: int = 20,
    role: Optional[UserRole] = None,
    search: Optional[str] = None,
    agence_id=None
) -> tuple[list[User], int]:

        query = self.db.query(User)

        if agence_id:
            query = query.filter(User.agence_id == agence_id)

        if role:
            query = query.filter(User.role == role)

        if search:
            pattern = f"%{search}%"
            query = query.filter(
            or_(
                User.full_name.ilike(pattern),
                User.email.ilike(pattern)
            )
        )

        total = query.count()
        users = query.offset(skip).limit(limit).all()

        presence_limit = datetime.now(timezone.utc) - timedelta(minutes=5)

        for user in users:
            if user.last_seen_at is None:
                user.is_online = False
            else:
                last_seen = user.last_seen_at

            # Si la date venant de la DB est naive,
            # on la considère comme étant en UTC
                if last_seen.tzinfo is None:
                    last_seen = last_seen.replace(tzinfo=timezone.utc)

                if last_seen < presence_limit:
                    user.is_online = False

        return users, total
