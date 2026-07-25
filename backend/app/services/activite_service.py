from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.activite import Activite, Question, Soumission, TypeActivite
from app.models.user import User, UserRole
from app.repositories.activite_repository import ActiviteRepository
from app.repositories.formation_repository import FormationRepository
from app.schemas.activite import ActiviteCreate, QuestionCreate, SoumissionCreate, SoumissionCorrection


class ActiviteService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = ActiviteRepository(db)
        self.formation_repository = FormationRepository(db)

    def _check_ownership_via_cours(self, cours, current_user: User):
        formation = cours.chapitre.module.formation   # ← était cours.module.formation
        if current_user.role != UserRole.ADMIN and formation.formateur_id != current_user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Vous n'êtes pas propriétaire de cette formation.")

    def create_activite(self, cours_id: UUID, data: ActiviteCreate, current_user: User) -> Activite:
        cours = self.formation_repository.get_cours(cours_id)
        if not cours:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Cours introuvable.")
        self._check_ownership_via_cours(cours, current_user)

        activite = Activite(**data.model_dump(), cours_id=cours_id)
        return self.repository.create_activite(activite)

    def add_question(self, activite_id: UUID, data: QuestionCreate, current_user: User) -> Question:
        activite = self.repository.get_activite(activite_id)
        if not activite:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Activité introuvable.")
        if activite.type != TypeActivite.QUIZ:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Seuls les quiz acceptent des questions.")
        self._check_ownership_via_cours(activite.cours, current_user)

        question = Question(**data.model_dump(), activite_id=activite_id)
        return self.repository.add_question(question)

    def get_activite(self, activite_id: UUID) -> Activite:
        activite = self.repository.get_activite(activite_id)
        if not activite:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Activité introuvable.")
        return activite
    
    def submit(self, activite_id: UUID, data: SoumissionCreate, current_user: User) -> Soumission:
        activite = self.get_activite(activite_id)

        soumission = Soumission(
        user_id=current_user.id,
        activite_id=activite_id,
        reponses=data.reponses,
        contenu_texte=data.contenu_texte,
    )

        correction = None
        if activite.type == TypeActivite.QUIZ:
            if not data.reponses or len(data.reponses) != len(activite.questions):
                raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                f"Le quiz attend {len(activite.questions)} réponse(s), {len(data.reponses or [])} reçue(s).",
            )
        correction = []
        bonnes_reponses = 0
        for question, reponse in zip(activite.questions, data.reponses):
            is_correct = question.reponse_correcte == reponse
            bonnes_reponses += is_correct
            correction.append({
                "question_id": question.id,
                "texte": question.texte,
                "choix": question.choix,
                "votre_reponse": reponse,
                "bonne_reponse": question.reponse_correcte,
                "is_correct": is_correct,
            })
        soumission.score = round((bonnes_reponses / len(activite.questions)) * 100, 1)
        from datetime import datetime, timezone
        soumission.corrected_at = datetime.now(timezone.utc)

        soumission = self.repository.create_soumission(soumission)

    # Attribut transitoire (non stocké en base) — juste pour la réponse HTTP immédiate
        if correction is not None:
         soumission.correction = correction

        return soumission

    
    def list_soumissions(self, activite_id: UUID, current_user: User) -> list[Soumission]:
        # Un apprenant ne voit que ses propres soumissions ; formateur/admin voient tout
        user_filter = current_user.id if current_user.role == UserRole.APPRENANT else None
        return self.repository.list_soumissions(activite_id, user_filter)

    def get_activite_for_role(self, activite_id: UUID, current_user: User):
        """Renvoie l'activité avec le bon niveau de détail (questions avec ou sans réponse)."""
        from app.schemas.activite import ActiviteForFormateur, ActiviteForApprenant

        activite = self.get_activite(activite_id)
        if current_user.role in (UserRole.ADMIN, UserRole.FORMATEUR):
            return ActiviteForFormateur.model_validate(activite)
        return ActiviteForApprenant.model_validate(activite)