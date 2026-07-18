from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from app.repositories.dashboard_repository import DashboardRepository
from app.repositories.agence_repository import AgenceRepository
from app.schemas.dashboard import (
    ApprenantSuivi, DashboardAdmin, DashboardResponsable, DashboardFormateur, FormationResume,
    DashboardApprenant, FormationEnCours, ActiviteRecente,
)


class DashboardService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = DashboardRepository(db)
        self.agence_repository = AgenceRepository(db)

    def get_admin_dashboard(self) -> DashboardAdmin:
        users_par_role = self.repository.count_users_by_role_global()
        formations_par_statut = self.repository.count_formations_by_statut()

        return DashboardAdmin(
            total_agences=self.repository.count_agences(),
            total_utilisateurs=sum(users_par_role.values()),
            total_formateurs=users_par_role.get("formateur", 0),
            total_apprenants=users_par_role.get("apprenant", 0),
            total_formations=sum(formations_par_statut.values()),
            formations_publiees=formations_par_statut.get("publiee", 0),
            formations_brouillon=formations_par_statut.get("brouillon", 0),
        )

    def get_responsable_dashboard(self, current_user: User) -> DashboardResponsable:
        if not current_user.agence_id:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Aucune agence associée à ce compte.")
        agence = self.agence_repository.get_by_id(current_user.agence_id)
        counts = self.agence_repository.count_users_by_role(current_user.agence_id)
        return DashboardResponsable(
            agence_nom=agence.nom,
            total_utilisateurs=sum(counts.values()),
            total_formateurs=counts.get("formateur", 0),
            total_apprenants=counts.get("apprenant", 0),
        )

    def get_formateur_dashboard(self, current_user: User) -> DashboardFormateur:
        formations_data = self.repository.get_formations_resume(current_user.id)
        return DashboardFormateur(
            total_formations=len(formations_data),
            total_apprenants_touches=self.repository.count_apprenants_touches(current_user.id),
            formations=[FormationResume(**f) for f in formations_data],
        )

    def get_apprenant_dashboard(self, current_user: User) -> DashboardApprenant:
        formations_data = self.repository.get_formations_en_cours(current_user.id)
        return DashboardApprenant(
            formations_en_cours=[FormationEnCours(**f) for f in formations_data],
            total_certificats=self.repository.count_certificats(current_user.id),
            total_formations_terminees=self.repository.count_formations_terminees(current_user.id),
            activite_recente=[],  # simplifié pour l'instant — voir remarque ci-dessous
        )
    def get_apprenants_suivi(self, current_user: User, formation_id=None) -> list[ApprenantSuivi]:
        data = self.repository.get_apprenants_suivi(current_user.id, formation_id)
        return [ApprenantSuivi(**d) for d in data]