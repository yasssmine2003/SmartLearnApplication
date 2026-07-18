from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_role
from app.database.session import get_db
from app.models.user import User, UserRole
from app.schemas.activite import (
    ActiviteCreate, QuestionCreate, SoumissionCreate, SoumissionCorrection, SoumissionRead,
)
from app.services.activite_service import ActiviteService

router = APIRouter(tags=["Activités"])


@router.post("/cours/{cours_id}/activites", status_code=201,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def create_activite(cours_id: UUID, data: ActiviteCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    activite = ActiviteService(db).create_activite(cours_id, data, current_user)
    return {"id": activite.id, "titre": activite.titre, "type": activite.type}


@router.post("/activites/{activite_id}/questions", status_code=201,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def add_question(activite_id: UUID, data: QuestionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    question = ActiviteService(db).add_question(activite_id, data, current_user)
    return {"id": question.id, "texte": question.texte}


@router.get("/activites/{activite_id}")
def get_activite(activite_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ActiviteService(db).get_activite_for_role(activite_id, current_user)


@router.post("/activites/{activite_id}/submit", response_model=SoumissionRead, status_code=201)
def submit_activite(activite_id: UUID, data: SoumissionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ActiviteService(db).submit(activite_id, data, current_user)


@router.patch("/soumissions/{soumission_id}/correct", response_model=SoumissionRead,
              dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def correct_soumission(soumission_id: UUID, data: SoumissionCorrection, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ActiviteService(db).correct_soumission(soumission_id, data, current_user)


@router.get("/activites/{activite_id}/soumissions", response_model=list[SoumissionRead])
def list_soumissions(activite_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ActiviteService(db).list_soumissions(activite_id, current_user)