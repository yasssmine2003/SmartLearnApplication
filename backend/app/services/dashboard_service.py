from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from app.repositories.dashboard_repository import DashboardRepository
from app.repositories.agence_repository import AgenceRepository
from app.schemas.dashboard import (
    ApprenantSuivi, DashboardResponsable, DashboardFormateur, FormationResume,
    DashboardApprenant, FormationEnCours, ActiviteRecente, DashboardAdminComplet,
    ApprenantDetailRead,
)


class DashboardService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = DashboardRepository(db)
        self.agence_repository = AgenceRepository(db)

    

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

    def get_apprenant_detail(self, current_user: User, apprenant_id: UUID) -> ApprenantDetailRead:
        """Détail complet d'un apprenant (réponses quiz, évaluations, chats Nova).
        Le formateur ne voit que les élèves inscrits à ses formations."""
        data = self.repository.get_apprenant_detail(current_user.id, apprenant_id)
        if not data:
            raise HTTPException(
                status.HTTP_404_NOT_FOUND,
                "Cet apprenant ne suit aucune de tes formations.",
            )
        return ApprenantDetailRead(**data)
    def get_admin_dashboard_complet(self) -> DashboardAdminComplet:
        return DashboardAdminComplet(
        kpis=self.repository.get_kpis_admin(),
        evolution_inscriptions=self.repository.get_evolution_inscriptions(),
        repartition_utilisateurs=self.repository.get_repartition_utilisateurs(),
        formations_publiees_par_mois=self.repository.get_formations_publiees_par_mois(),
        progression_moyenne_par_mois=self.repository.get_progression_moyenne_par_mois(),
        top_formations=self.repository.get_top_formations(),
        stats_rapides=self.repository.get_stats_rapides(),
        agences_stats=self.repository.get_agences_stats(),
    )