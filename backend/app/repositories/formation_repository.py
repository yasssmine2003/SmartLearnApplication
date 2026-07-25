from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session, joinedload

from app.models.formation import Formation, Module, Cours, Ressource, StatutFormation, Chapitre


class FormationRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, formation: Formation) -> Formation:
        self.db.add(formation)
        self.db.commit()
        self.db.refresh(formation)
        return formation

    def get_by_id(self, formation_id: UUID) -> Optional[Formation]:
        return self.db.query(Formation).filter(Formation.id == formation_id).first()

    def get_with_full_tree(self, formation_id: UUID) -> Optional[Formation]:
        return (
        self.db.query(Formation)
        .options(
            joinedload(Formation.modules)
            .joinedload(Module.chapitres)
            .joinedload(Chapitre.cours)
            .joinedload(Cours.ressources)
        )
        .options(
            joinedload(Formation.modules)
            .joinedload(Module.chapitres)
            .joinedload(Chapitre.cours)
            .joinedload(Cours.activites)
        )
        .filter(Formation.id == formation_id)
        .first()
    )

    def list_all(self, skip: int, limit: int, statut: Optional[StatutFormation], formateur_id: Optional[UUID]):
        query = self.db.query(Formation)
        if statut:
            query = query.filter(Formation.statut == statut)
        if formateur_id:
            query = query.filter(Formation.formateur_id == formateur_id)
        total = query.count()
        formations = query.offset(skip).limit(limit).all()
        return formations, total

    def update(self, formation: Formation) -> Formation:
        self.db.commit()
        self.db.refresh(formation)
        return formation

    def delete(self, formation: Formation) -> None:
        self.db.delete(formation)
        self.db.commit()

    # ─── Module ───
    def add_module(self, module: Module) -> Module:
        self.db.add(module)
        self.db.commit()
        self.db.refresh(module)
        return module

    def get_module(self, module_id: UUID) -> Optional[Module]:
        return self.db.query(Module).filter(Module.id == module_id).first()

    # ─── Cours ───
    def add_cours(self, cours: Cours) -> Cours:
        self.db.add(cours)
        self.db.commit()
        self.db.refresh(cours)
        return cours

    def get_cours(self, cours_id: UUID) -> Optional[Cours]:
        return self.db.query(Cours).filter(Cours.id == cours_id).first()

    # ─── Ressource ───
    def add_ressource(self, ressource: Ressource) -> Ressource:
        self.db.add(ressource)
        self.db.commit()
        self.db.refresh(ressource)
        return ressource
    #--- Chapitre ---
    def get_chapitre(self, chapitre_id: UUID) -> Optional[Chapitre]:
        return self.db.query(Chapitre).filter(Chapitre.id == chapitre_id).first()

    def add_chapitre(self, chapitre: Chapitre) -> Chapitre:
        self.db.add(chapitre)
        self.db.commit()
        self.db.refresh(chapitre)
        return chapitre