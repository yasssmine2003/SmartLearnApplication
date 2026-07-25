from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.formation import Formation, Module, Cours, Ressource, StatutFormation, Chapitre
from app.models.user import User, UserRole
from app.repositories.formation_repository import FormationRepository
from app.schemas.formation import (
    FormationCreate, FormationUpdate, ModuleCreate, CoursCreate, RessourceCreate,ChapitreCreate
)

# Transitions de statut autorisées (machine à états)
TRANSITIONS_AUTORISEES = {
    StatutFormation.BROUILLON: {StatutFormation.PUBLIEE},
    StatutFormation.PUBLIEE: {StatutFormation.ARCHIVEE, StatutFormation.BROUILLON},
    StatutFormation.ARCHIVEE: set(),  # état final, aucune transition possible
}


class FormationService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = FormationRepository(db)

    def _check_ownership(self, formation: Formation, current_user: User):
        if current_user.role != UserRole.ADMIN and formation.formateur_id != current_user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Vous n'êtes pas propriétaire de cette formation.")

    def create_formation(self, data: FormationCreate, current_user: User) -> Formation:
        formation = Formation(**data.model_dump(), formateur_id=current_user.id)
        return self.repository.create(formation)

    def get_formation_detail(self, formation_id: UUID) -> Formation:
        formation = self.repository.get_with_full_tree(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")
        return formation

    def list_formations(self, current_user: User, skip: int, limit: int, formateur_id: UUID | None):
        # Un apprenant ne voit que les formations publiées
        statut = StatutFormation.PUBLIEE if current_user.role == UserRole.APPRENANT else None
        return self.repository.list_all(skip, limit, statut, formateur_id)

    def update_formation(self, formation_id: UUID, data: FormationUpdate, current_user: User) -> Formation:
        formation = self.repository.get_by_id(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")
        self._check_ownership(formation, current_user)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(formation, field, value)
        return self.repository.update(formation)

    def change_statut(self, formation_id: UUID, nouveau_statut: StatutFormation, current_user: User) -> Formation:
        formation = self.repository.get_by_id(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")
        self._check_ownership(formation, current_user)

        if nouveau_statut not in TRANSITIONS_AUTORISEES[formation.statut]:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                f"Transition de '{formation.statut.value}' vers '{nouveau_statut.value}' non autorisée.",
            )
        formation.statut = nouveau_statut
        return self.repository.update(formation)

    def delete_formation(self, formation_id: UUID, current_user: User) -> None:
        formation = self.repository.get_by_id(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")
        self._check_ownership(formation, current_user)
        self.repository.delete(formation)

    # ─── Module ───
    def add_module(self, formation_id: UUID, data: ModuleCreate, current_user: User) -> Module:
        formation = self.repository.get_by_id(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")
        self._check_ownership(formation, current_user)
        module = Module(**data.model_dump(), formation_id=formation_id)
        return self.repository.add_module(module)

    # ─── Cours ───
    def add_cours(self, chapitre_id: UUID, data: CoursCreate, current_user: User) -> Cours:
        chapitre = self.repository.get_chapitre(chapitre_id)
        if not chapitre:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Chapitre introuvable.")
        self._check_ownership(chapitre.module.formation, current_user)   # ← chemin mis à jour
        cours = Cours(**data.model_dump(), chapitre_id=chapitre_id)       # ← chapitre_id, plus module_id
        return self.repository.add_cours(cours)

    # ─── Ressource ───
    def add_ressource(self, cours_id: UUID, data: RessourceCreate, current_user: User) -> Ressource:
        cours = self.repository.get_cours(cours_id)
        if not cours:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Cours introuvable.")
        self._check_ownership(cours.module.formation, current_user)
        ressource = Ressource(**data.model_dump(), cours_id=cours_id)
        return self.repository.add_ressource(ressource)
    #------Chapitre--------
    def add_chapitre(self, module_id: UUID, data: ChapitreCreate, current_user: User) -> Chapitre:
        module = self.repository.get_module(module_id)
        if not module:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Module introuvable.")
        self._check_ownership(module.formation, current_user)
        chapitre = Chapitre(**data.model_dump(), module_id=module_id)
        return self.repository.add_chapitre(chapitre)