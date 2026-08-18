from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_role
from app.database.session import get_db
from app.models.user import User, UserRole
from app.schemas.recommendation import RecommandationFormation
from app.services.recommendation_service import RecommendationService

router = APIRouter(prefix="/recommandations", tags=["Recommandations"])


@router.get("/", response_model=list[RecommandationFormation], dependencies=[Depends(require_role(UserRole.APPRENANT))])
def get_recommandations(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return RecommendationService(db).get_recommandations(current_user.id)