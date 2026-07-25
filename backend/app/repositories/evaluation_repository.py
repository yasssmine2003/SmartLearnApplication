from typing import Optional
from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.models.evaluation import Evaluation, EvaluationQuestion, EvaluationSoumission, TypeEvaluation
from app.models.formation import Cours, Module, Chapitre
from app.models.progression import CoursProgression, Inscription


class EvaluationRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, evaluation: Evaluation) -> Evaluation:
        self.db.add(evaluation)
        self.db.commit()
        self.db.refresh(evaluation)
        return evaluation

    def get_by_id(self, evaluation_id: UUID) -> Optional[Evaluation]:
        return (
            self.db.query(Evaluation)
            .options(joinedload(Evaluation.questions))
            .filter(Evaluation.id == evaluation_id)
            .first()
        )

    def list_for_formation(self, formation_id: UUID) -> list[Evaluation]:
        return self.db.query(Evaluation).filter(Evaluation.formation_id == formation_id).all()

    def add_question(self, question: EvaluationQuestion) -> EvaluationQuestion:
        self.db.add(question)
        self.db.commit()
        self.db.refresh(question)
        return question

    def create_soumission(self, soumission: EvaluationSoumission) -> EvaluationSoumission:
        self.db.add(soumission)
        self.db.commit()
        self.db.refresh(soumission)
        return soumission

    def get_meilleur_score(self, user_id: UUID, evaluation_id: UUID) -> Optional[float]:
        return (
            self.db.query(func.max(EvaluationSoumission.score))
            .filter(EvaluationSoumission.user_id == user_id, EvaluationSoumission.evaluation_id == evaluation_id)
            .scalar()
        )

    def all_cours_completes_dans_module(self, user_id: UUID, module_id: UUID) -> bool:
        """Vérifie que TOUS les cours de ce module (à travers ses chapitres) sont terminés par l'utilisateur."""
        total_cours = (
            self.db.query(func.count(Cours.id))
            .join(Chapitre, Cours.chapitre_id == Chapitre.id)
            .filter(Chapitre.module_id == module_id)
            .scalar()
        )
        if total_cours == 0:
            return False

        cours_completes = (
            self.db.query(func.count(CoursProgression.id))
            .join(Cours, CoursProgression.cours_id == Cours.id)
            .join(Chapitre, Cours.chapitre_id == Chapitre.id)
            .filter(
                Chapitre.module_id == module_id,
                CoursProgression.user_id == user_id,
                CoursProgression.is_complete.is_(True),
            )
            .scalar()
        )
        return cours_completes == total_cours

    def formation_est_a_100(self, user_id: UUID, formation_id: UUID) -> bool:
        inscription = (
            self.db.query(Inscription)
            .filter(Inscription.user_id == user_id, Inscription.formation_id == formation_id)
            .first()
        )
        return inscription is not None and inscription.progression_percent >= 100