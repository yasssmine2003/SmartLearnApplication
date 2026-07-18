from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.formation import Formation
from app.models.progression import Inscription, CoursProgression
from app.repositories.progression_repository import ProgressionRepository
from app.repositories.formation_repository import FormationRepository
from app.schemas.progression import FormationProgression, ModuleProgression, CoursStatut


class ProgressionService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = ProgressionRepository(db)
        self.formation_repository = FormationRepository(db)

    def enroll(self, formation_id: UUID, user_id: UUID) -> Inscription:
        formation = self.formation_repository.get_by_id(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")

        # Vérification du prérequis, s'il existe
        if formation.prerequis_formation_id:
            prerequis_inscription = self.repository.get_inscription(user_id, formation.prerequis_formation_id)
            if not prerequis_inscription or not prerequis_inscription.completed_at:
                raise HTTPException(
                    status.HTTP_400_BAD_REQUEST,
                    "Tu dois d'abord terminer la formation prérequise avant de t'inscrire à celle-ci.",
                )

        existing = self.repository.get_inscription(user_id, formation_id)
        if existing:
            return existing  # déjà inscrit — idempotent, pas une erreur

        inscription = Inscription(user_id=user_id, formation_id=formation_id)
        return self.repository.create_inscription(inscription)

    def get_formation_progression(self, formation_id: UUID, user_id: UUID) -> FormationProgression:
        formation = self.formation_repository.get_with_full_tree(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")

        inscription = self.repository.get_inscription(user_id, formation_id)

        # Liste ordonnée de tous les cours, tous modules confondus
        tous_les_cours = [c for module in formation.modules for c in module.cours]
        cours_ids = [c.id for c in tous_les_cours]
        completed_ids = self.repository.get_completed_cours_ids(user_id, cours_ids)

        modules_out = []
        precedent_termine = True  # le tout premier cours est toujours déverrouillé

        for module in formation.modules:
            cours_out = []
            for cours in module.cours:
                is_complete = cours.id in completed_ids
                cours_out.append(
                    CoursStatut(
                        id=cours.id,
                        titre=cours.titre,
                        ordre=cours.ordre,
                        is_complete=is_complete,
                        is_unlocked=precedent_termine,
                    )
                )
                precedent_termine = is_complete  # le suivant se déverrouille seulement si celui-ci est fini

            modules_out.append(ModuleProgression(id=module.id, titre=module.titre, cours=cours_out))

        return FormationProgression(
            formation_id=formation.id,
            progression_percent=inscription.progression_percent if inscription else 0.0,
            is_enrolled=inscription is not None,
            modules=modules_out,
        )

    def complete_cours(self, cours_id: UUID, user_id: UUID) -> None:
        cours = self.formation_repository.get_cours(cours_id)
        if not cours:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Cours introuvable.")

        formation = cours.module.formation
        inscription = self.repository.get_inscription(user_id, formation.id)
        if not inscription:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Tu dois d'abord t'inscrire à cette formation.")

        # Vérifie que le cours est bien déverrouillé avant de le marquer terminé
        progression = self.get_formation_progression(formation.id, user_id)
        cours_statut = next(
            (c for m in progression.modules for c in m.cours if c.id == cours_id), None
        )
        if not cours_statut or not cours_statut.is_unlocked:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Ce cours n'est pas encore déverrouillé.")

        cours_progression = self.repository.get_or_create_cours_progression(user_id, cours_id)
        if not cours_progression.is_complete:
            self.repository.mark_complete(cours_progression)

        self._recalculer_progression(formation, inscription, user_id)

    def _recalculer_progression(self, formation: Formation, inscription: Inscription, user_id: UUID):
        from datetime import datetime, timezone

        formation_complete = self.formation_repository.get_with_full_tree(formation.id)
        tous_les_cours = [c for module in formation_complete.modules for c in module.cours]
        total = len(tous_les_cours)
        if total == 0:
            return

        completed_ids = self.repository.get_completed_cours_ids(user_id, [c.id for c in tous_les_cours])
        percent = round((len(completed_ids) / total) * 100, 1)

        inscription.progression_percent = percent
        if percent >= 100 and not inscription.completed_at:
            inscription.completed_at = datetime.now(timezone.utc)

        self.repository.update_inscription(inscription)
    def list_mes_formations(self, user_id):
        rows = self.repository.list_mes_formations(user_id)
        return [{"id": r[0], "titre": r[1]} for r in rows]