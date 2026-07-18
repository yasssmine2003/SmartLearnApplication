from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.formation import Ressource, Cours, Module, Formation


class RessourceRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, ressource: Ressource) -> Ressource:
        self.db.add(ressource)
        self.db.commit()
        self.db.refresh(ressource)
        return ressource

    def get_by_id(self, ressource_id: UUID) -> Optional[Ressource]:
        return self.db.query(Ressource).filter(Ressource.id == ressource_id).first()

    def update(self, ressource: Ressource) -> Ressource:
        self.db.commit()
        self.db.refresh(ressource)
        return ressource

    def delete(self, ressource: Ressource) -> None:
        self.db.delete(ressource)
        self.db.commit()

    def get_storage_path_components(self, cours_id: UUID) -> tuple[UUID, UUID, UUID]:
        """Remonte la hiérarchie pour construire le chemin de stockage formations/{id}/modules/{id}/cours/{id}."""
        result = (
            self.db.query(Formation.id, Module.id, Cours.id)
            .join(Module, Module.formation_id == Formation.id)
            .join(Cours, Cours.module_id == Module.id)
            .filter(Cours.id == cours_id)
            .first()
        )
        return result  # (formation_id, module_id, cours_id) ou None