from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_role
from app.database.session import get_db
from app.models.formation import StatutFormation
from app.models.user import User, UserRole
from app.schemas.formation import (
    FormationCreate, FormationUpdate, FormationRead, FormationDetail,
    ModuleCreate, ModuleRead, CoursCreate, CoursRead,
)
from app.services.formation_service import FormationService
from app.schemas.formation import ChapitreCreate, ChapitreRead
router = APIRouter(tags=["Formations"])


@router.post("/formations", response_model=FormationRead, status_code=201
             ,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))]
             )
def create_formation(data: FormationCreate, db: Session = Depends(get_db)
                     , current_user: User = Depends(get_current_user)
                     ):
    return FormationService(db).create_formation(data, 
                                                 current_user
                                                 )


@router.get("/formations", response_model=list[FormationRead])
def list_formations(
    skip: int = 0, limit: int = 20, formateur_id: UUID | None = None,
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user),
):
    formations, _ = FormationService(db).list_formations(current_user, skip, limit, formateur_id)
    return formations


@router.get("/formations/{formation_id}", response_model=FormationDetail)
def get_formation(formation_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return FormationService(db).get_formation_detail(formation_id)


@router.patch("/formations/{formation_id}", response_model=FormationRead,
              dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def update_formation(formation_id: UUID, data: FormationUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return FormationService(db).update_formation(formation_id, data, current_user)


@router.post("/formations/{formation_id}/publish", response_model=FormationRead,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def publish_formation(formation_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return FormationService(db).change_statut(formation_id, StatutFormation.PUBLIEE, current_user)


@router.post("/formations/{formation_id}/archive", response_model=FormationRead,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def archive_formation(formation_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return FormationService(db).change_statut(formation_id, StatutFormation.ARCHIVEE, current_user)


@router.delete("/formations/{formation_id}", status_code=204,
               dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def delete_formation(formation_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    FormationService(db).delete_formation(formation_id, current_user)


@router.post("/formations/{formation_id}/modules", response_model=ModuleRead, status_code=201,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def add_module(formation_id: UUID, data: ModuleCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return FormationService(db).add_module(formation_id, data, current_user)
@router.post("/modules/{module_id}/chapitres", response_model=ChapitreRead, status_code=201,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def add_chapitre(module_id: UUID, data: ChapitreCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return FormationService(db).add_chapitre(module_id, data, current_user)


@router.post("/chapitres/{chapitre_id}/cours", response_model=CoursRead, status_code=201,
             dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.ADMIN))])
def add_cours(chapitre_id: UUID, data: CoursCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return FormationService(db).add_cours(chapitre_id, data, current_user)