from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from uuid import UUID
from app.core.deps import get_current_user, require_role
from app.database.session import get_db
from app.models.user import User, UserRole, LoginHistory
from app.schemas.dashboard import  DashboardResponsable, DashboardFormateur, DashboardApprenant
from app.services.dashboard_service import DashboardService
from app.schemas.dashboard import ApprenantSuivi, ApprenantDetailRead, ApprenantConnexion
router = APIRouter(prefix="/dashboard", tags=["Dashboard"])
from app.schemas.dashboard import DashboardAdminComplet




@router.get("/responsable", response_model=DashboardResponsable, dependencies=[Depends(require_role(UserRole.RESPONSABLE))])
def responsable_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return DashboardService(db).get_responsable_dashboard(current_user)


@router.get("/formateur", response_model=DashboardFormateur, dependencies=[Depends(require_role(UserRole.FORMATEUR))])
def formateur_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return DashboardService(db).get_formateur_dashboard(current_user)


@router.get("/apprenant", response_model=DashboardApprenant, dependencies=[Depends(require_role(UserRole.APPRENANT))])
def apprenant_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return DashboardService(db).get_apprenant_dashboard(current_user)
@router.get("/formateur/apprenants", response_model=list[ApprenantSuivi], dependencies=[Depends(require_role(UserRole.FORMATEUR))])
def get_apprenants_suivi(formation_id: UUID | None = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return DashboardService(db).get_apprenants_suivi(current_user, formation_id)


@router.get("/formateur/apprenants/{apprenant_id}/detail", response_model=ApprenantDetailRead, dependencies=[Depends(require_role(UserRole.FORMATEUR))])
def get_apprenant_detail(apprenant_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Détail complet d'un apprenant : réponses aux quiz de cours, évaluations, quiz IA et chats Nova."""
    return DashboardService(db).get_apprenant_detail(current_user, apprenant_id)

@router.get("/formateur/apprenants/{apprenant_id}/connexions", response_model=list[ApprenantConnexion], dependencies=[Depends(require_role(UserRole.FORMATEUR))])
def get_apprenant_connexions(apprenant_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    DashboardService(db).get_apprenant_detail(current_user, apprenant_id)
    return db.query(LoginHistory).filter(LoginHistory.user_id == apprenant_id).order_by(LoginHistory.login_at.desc()).limit(12).all()

@router.get("/admin/complet", response_model=DashboardAdminComplet, dependencies=[Depends(require_role(UserRole.ADMIN))])
def admin_dashboard_complet(db: Session = Depends(get_db)):
    return DashboardService(db).get_admin_dashboard_complet()
