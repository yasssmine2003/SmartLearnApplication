from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.formation import Formation
from app.models.progression import Inscription, CoursProgression
from app.repositories.progression_repository import ProgressionRepository
from app.repositories.formation_repository import FormationRepository
from app.schemas.progression import FormationProgression, ModuleProgression, CoursStatut
from app.models.formation import Cours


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

    # On aplatit tous les cours, tous modules ET chapitres confondus, en respectant l'ordre
        tous_les_cours = [
        c
        for module in formation.modules
        for chapitre in module.chapitres
        for c in chapitre.cours
    ]
        cours_ids = [c.id for c in tous_les_cours]
        completed_ids = self.repository.get_completed_cours_ids(user_id, cours_ids)

        modules_out = []
        precedent_termine = True

        for module in formation.modules:
            chapitres_out = []
            for chapitre in module.chapitres:
                cours_out = []
                for cours in chapitre.cours:
                    is_complete = cours.id in completed_ids
                    cours_out.append(CoursStatut(
                        id=cours.id, titre=cours.titre, ordre=cours.ordre,
                        is_complete=is_complete, is_unlocked=precedent_termine,
                ))
                    precedent_termine = is_complete
                chapitres_out.append({"id": chapitre.id, "titre": chapitre.titre, "cours": cours_out})
            modules_out.append(ModuleProgression(id=module.id, titre=module.titre, chapitres=chapitres_out))

        return FormationProgression(
        formation_id=formation.id,
        progression_percent=inscription.progression_percent if inscription else 0.0,
        is_enrolled=inscription is not None,
        modules=modules_out,
    )
    def _recalculer_progression(self, formation: Formation, inscription: Inscription, user_id: UUID):
        from datetime import datetime, timezone

        formation_complete = self.formation_repository.get_with_full_tree(formation.id)
        tous_les_cours = [
    c
    for module in formation_complete.modules
    for chapitre in module.chapitres
    for c in chapitre.cours
]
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
        return [
        {"id": r[0], "titre": r[1], "progression_percent": r[2] or 0.0}
        for r in rows
    ]
    

    def complete_cours(self, cours_id: UUID, user_id: UUID):
        cours = (
        self.db.query(Cours)
        .filter(Cours.id == cours_id)
        .first()
    )

        if not cours:
            raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cours introuvable."
        )

        formation = cours.chapitre.module.formation

        inscription = self.repository.get_inscription(
        user_id,
        formation.id
    )

        if not inscription:
            raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vous n'êtes pas inscrit à cette formation."
        )

        progression = self.repository.get_or_create_cours_progression(
        user_id,
        cours_id
    )

        if not progression.is_complete:
            self.repository.mark_complete(progression)

        self._recalculer_progression(
        formation,
        inscription,
        user_id,
    )

        # Attribue automatiquement les badges mérités (premier cours, nb cours, ...)
        try:
            from app.services.badge_service import BadgeService
            BadgeService(self.db).check_and_award(user_id)
        except Exception:
            pass  # ne bloque jamais la complétion d'un cours

        return progression
