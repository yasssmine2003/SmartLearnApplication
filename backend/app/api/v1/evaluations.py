from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_role
from app.database.session import get_db
from app.models.user import User, UserRole
from app.schemas.evaluation import EvaluationCreate, EvaluationQuestionCreate, EvaluationSubmit, EvaluationResultat
from app.services.evaluation_service import EvaluationService

router = APIRouter(tags=["Évaluations"])


@router.post("/formations/{formation_id}/evaluations", status_code=201,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def create_evaluation(formation_id: UUID, data: EvaluationCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    e = EvaluationService(db).create_evaluation(formation_id, data, current_user)
    return {"id": e.id, "titre": e.titre, "type": e.type}


@router.post("/evaluations/{evaluation_id}/questions", status_code=201,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def add_question(evaluation_id: UUID, data: EvaluationQuestionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    q = EvaluationService(db).add_question(evaluation_id, data, current_user)
    return {"id": q.id}


@router.get("/formations/{formation_id}/evaluations")
def list_evaluations(formation_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return EvaluationService(db).list_for_formation(formation_id, current_user)


@router.get("/evaluations/{evaluation_id}")
def get_evaluation(evaluation_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return EvaluationService(db).get_for_role(evaluation_id, current_user)


@router.post("/evaluations/{evaluation_id}/submit", response_model=EvaluationResultat)
def submit_evaluation(evaluation_id: UUID, data: EvaluationSubmit, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return EvaluationService(db).submit(evaluation_id, data, current_user)