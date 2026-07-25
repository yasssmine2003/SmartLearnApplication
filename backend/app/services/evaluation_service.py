from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.evaluation import Evaluation, EvaluationQuestion, EvaluationSoumission, TypeEvaluation
from app.models.user import User, UserRole
from app.repositories.evaluation_repository import EvaluationRepository
from app.repositories.formation_repository import FormationRepository
from app.schemas.evaluation import EvaluationCreate, EvaluationQuestionCreate, EvaluationSubmit


class EvaluationService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = EvaluationRepository(db)
        self.formation_repository = FormationRepository(db)

    def _check_ownership(self, formation, current_user: User):
        if current_user.role != UserRole.ADMIN and formation.formateur_id != current_user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Vous n'êtes pas propriétaire de cette formation.")

    def create_evaluation(self, formation_id: UUID, data: EvaluationCreate, current_user: User) -> Evaluation:
        formation = self.formation_repository.get_by_id(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")
        self._check_ownership(formation, current_user)

        if data.type == TypeEvaluation.FIN_MODULE and not data.module_id:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Une évaluation de fin de module doit préciser module_id.")

        evaluation = Evaluation(
            titre=data.titre, type=data.type, seuil_reussite=data.seuil_reussite,
            formation_id=formation_id,
            module_id=data.module_id if data.type == TypeEvaluation.FIN_MODULE else None,
        )
        return self.repository.create(evaluation)

    def add_question(self, evaluation_id: UUID, data: EvaluationQuestionCreate, current_user: User) -> EvaluationQuestion:
        evaluation = self.repository.get_by_id(evaluation_id)
        if not evaluation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Évaluation introuvable.")
        self._check_ownership(evaluation.formation, current_user)

        question = EvaluationQuestion(**data.model_dump(), evaluation_id=evaluation_id)
        return self.repository.add_question(question)

    def _is_unlocked(self, evaluation: Evaluation, user_id: UUID) -> bool:
        if evaluation.type == TypeEvaluation.FIN_MODULE:
            return self.repository.all_cours_completes_dans_module(user_id, evaluation.module_id)
        return self.repository.formation_est_a_100(user_id, evaluation.formation_id)

    def list_for_formation(self, formation_id: UUID, current_user: User):
        evaluations = self.repository.list_for_formation(formation_id)
        result = []
        for e in evaluations:
            unlocked = self._is_unlocked(e, current_user.id) if current_user.role == UserRole.APPRENANT else True
            meilleur = self.repository.get_meilleur_score(current_user.id, e.id)
            result.append({
                "id": e.id, "titre": e.titre, "type": e.type, "seuil_reussite": e.seuil_reussite,
                "is_unlocked": unlocked, "meilleur_score": meilleur,
                "reussie": meilleur is not None and meilleur >= e.seuil_reussite,
            })
        return result

    def get_for_role(self, evaluation_id: UUID, current_user: User):
        from app.schemas.evaluation import EvaluationDetailFormateur, EvaluationDetailApprenant

        evaluation = self.repository.get_by_id(evaluation_id)
        if not evaluation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Évaluation introuvable.")

        if current_user.role in (UserRole.ADMIN, UserRole.FORMATEUR):
            return EvaluationDetailFormateur.model_validate(evaluation)

        if not self._is_unlocked(evaluation, current_user.id):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Cette évaluation n'est pas encore débloquée.")
        return EvaluationDetailApprenant.model_validate(evaluation)

    def submit(self, evaluation_id: UUID, data: EvaluationSubmit, current_user: User) -> dict:
        evaluation = self.repository.get_by_id(evaluation_id)
        if not evaluation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Évaluation introuvable.")
        if not self._is_unlocked(evaluation, current_user.id):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Cette évaluation n'est pas encore débloquée.")
        if len(data.reponses) != len(evaluation.questions):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Nombre de réponses incorrect.")

        bonnes = sum(1 for q, r in zip(evaluation.questions, data.reponses) if q.reponse_correcte == r)
        score = round((bonnes / len(evaluation.questions)) * 100, 1)

        soumission = EvaluationSoumission(
            user_id=current_user.id, evaluation_id=evaluation_id, reponses=data.reponses, score=score,
        )
        self.repository.create_soumission(soumission)

        return {"score": score, "reussie": score >= evaluation.seuil_reussite, "seuil_reussite": evaluation.seuil_reussite}