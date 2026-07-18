from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.progression import InscriptionRead, FormationProgression
from app.services.progression_service import ProgressionService

router = APIRouter(tags=["Progression"])


@router.post("/formations/{formation_id}/enroll", response_model=InscriptionRead, status_code=201)
def enroll(formation_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ProgressionService(db).enroll(formation_id, current_user.id)


@router.get("/formations/{formation_id}/progression", response_model=FormationProgression)
def get_progression(formation_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ProgressionService(db).get_formation_progression(formation_id, current_user.id)


@router.post("/cours/{cours_id}/complete", status_code=200)
def complete_cours(cours_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    ProgressionService(db).complete_cours(cours_id, current_user.id)
    return {"detail": "Cours marqué comme terminé."}
@router.get("/mes-formations")
def list_mes_formations(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ProgressionService(db).list_mes_formations(current_user.id)