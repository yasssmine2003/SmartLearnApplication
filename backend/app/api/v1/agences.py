from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import require_role, get_current_user
from app.database.session import get_db
from app.models.user import User, UserRole
from app.schemas.agence import AgenceCreate, AgenceUpdate, AgenceRead, AgenceStats
from app.services.agence_service import AgenceService

router = APIRouter(prefix="/agences", tags=["Agences"])


@router.post("/", response_model=AgenceRead, status_code=201
             , dependencies=[Depends(require_role(UserRole.ADMIN))]
             )
def create_agence(data: AgenceCreate, db: Session = Depends(get_db)):
    return AgenceService(db).create_agence(data)


@router.get("/", response_model=list[AgenceRead])
def list_agences(skip: int = 0, limit: int = 20, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    agences, _ = AgenceService(db).list_agences(skip, limit)
    return agences


@router.get("/{agence_id}", response_model=AgenceRead)
def get_agence(agence_id: UUID, db: Session = Depends(get_db)
               
               ,current_user: User = Depends(get_current_user)
               ):
    return AgenceService(db).get_agence(agence_id)


@router.get("/{agence_id}/stats", response_model=AgenceStats)
def get_agence_stats(agence_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return AgenceService(db).get_stats(agence_id)


@router.patch("/{agence_id}", response_model=AgenceRead, dependencies=[Depends(require_role(UserRole.ADMIN))])
def update_agence(agence_id: UUID, data: AgenceUpdate, db: Session = Depends(get_db)):
    return AgenceService(db).update_agence(agence_id, data)


@router.delete("/{agence_id}", status_code=204, dependencies=[Depends(require_role(UserRole.ADMIN))])
def delete_agence(agence_id: UUID, db: Session = Depends(get_db)):
    AgenceService(db).delete_agence(agence_id)


@router.post("/{agence_id}/users/{user_id}", dependencies=[Depends(require_role(UserRole.ADMIN))])
def assign_user_to_agence(agence_id: UUID, user_id: UUID, db: Session = Depends(get_db)):
    AgenceService(db).assign_user(agence_id, user_id, db)
    return {"detail": "Utilisateur affecté avec succès."}