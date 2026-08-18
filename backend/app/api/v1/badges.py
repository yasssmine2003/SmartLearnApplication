from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_role
from app.database.session import get_db
from app.models.user import User, UserRole
from app.schemas.badge import BadgeObtenuRead, MesBadgesRead
from app.services.badge_service import BadgeService

router = APIRouter(prefix="/badges", tags=["Badges"])


@router.get("/mes-badges", response_model=MesBadgesRead)
def mes_badges(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Liste tous les badges avec leur état pour l'apprenant courant.
    Évalue et attribue automatiquement les badges manquants (appel idempotent)."""
    service = BadgeService(db)
    service.check_and_award(current_user.id)
    return service.list_mes_badges(current_user.id)


@router.get("/mes-badges/count", response_model=dict)
def mes_badges_count(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Nombre total de badges obtenus par l'apprenant courant."""
    service = BadgeService(db)
    service.check_and_award(current_user.id)
    return {"count": service.count_badges(current_user.id)}


@router.get("/apprenants/{apprenant_id}", response_model=MesBadgesRead, dependencies=[Depends(require_role(UserRole.FORMATEUR, UserRole.RESPONSABLE, UserRole.ADMIN))])
def badges_apprenant(apprenant_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Vue formateur : badges d'un apprenant (aucune attribution déclenchée).
    Note : l'ID passé peut être un UUID ; on le convertit pour la lecture seule."""
    from uuid import UUID
    try:
        user_id = UUID(str(apprenant_id))
    except ValueError:
        from fastapi import HTTPException, status
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Identifiant apprenant invalide.")
    return BadgeService(db).list_mes_badges(user_id)
