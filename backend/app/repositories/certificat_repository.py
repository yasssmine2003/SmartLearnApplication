from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.certificat import Certificat
from app.models.activite import Soumission, Activite, TypeActivite
from app.models.formation import Cours, Module
from app.models.user import User, UserRole
from app.models.formation import Formation,Chapitre

class CertificatRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_user_and_formation(self, user_id: UUID, formation_id: UUID) -> Optional[Certificat]:
        return (
            self.db.query(Certificat)
            .filter(Certificat.user_id == user_id, Certificat.formation_id == formation_id)
            .first()
        )

    def get_by_code(self, code: UUID) -> Optional[Certificat]:
        return self.db.query(Certificat).filter(Certificat.code_verification == code).first()

    def create(self, certificat: Certificat) -> Certificat:
        self.db.add(certificat)
        self.db.commit()
        self.db.refresh(certificat)
        return certificat

    def list_for_user(self, user_id: UUID) -> list[Certificat]:
        return self.db.query(Certificat).filter(Certificat.user_id == user_id).all()

    def get_score_moyen_quiz(self, user_id: UUID, formation_id: UUID) -> Optional[float]:
        """Moyenne des scores obtenus par l'utilisateur sur tous les quiz de la formation.
        Ne prend en compte que la MEILLEURE tentative par quiz (l'apprenant peut réessayer)."""
        quiz_ids = (
        self.db.query(Activite.id)
    .join(Cours, Activite.cours_id == Cours.id)
    .join(Chapitre, Cours.chapitre_id == Chapitre.id)
    .join(Module, Chapitre.module_id == Module.id)
    .filter(
        Module.formation_id == formation_id,
        Activite.type == TypeActivite.QUIZ
    )
    .all()
)
        quiz_ids = [q[0] for q in quiz_ids]
        if not quiz_ids:
            return None  # pas de quiz dans cette formation → pas de condition de score

        meilleurs_scores = []
        for quiz_id in quiz_ids:
            meilleur = (
                self.db.query(Soumission.score)
                .filter(Soumission.user_id == user_id, Soumission.activite_id == quiz_id)
                .order_by(Soumission.score.desc())
                .first()
            )
            meilleurs_scores.append(meilleur[0] if meilleur else 0)

        return sum(meilleurs_scores) / len(meilleurs_scores)
    def list_scoped(self, current_user: User) -> list[Certificat]:
        query = self.db.query(Certificat)

        if current_user.role == UserRole.FORMATEUR:
            query = query.join(Formation, Certificat.formation_id == Formation.id).filter(
            Formation.formateur_id == current_user.id
        )
        elif current_user.role == UserRole.RESPONSABLE:
            query = query.join(User, Certificat.user_id == User.id).filter(
            User.agence_id == current_user.agence_id
        )
        # Admin : aucun filtre, il voit tout

        return query.order_by(Certificat.delivre_le.desc()).all()