import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from io import BytesIO
from reportlab.lib.pagesizes import landscape, A4
from reportlab.lib.colors import HexColor
from reportlab.lib.units import cm
from reportlab.pdfgen import canvas

from app.models.certificat import Certificat
from app.repositories.certificat_repository import CertificatRepository
from app.repositories.formation_repository import FormationRepository
from app.repositories.progression_repository import ProgressionRepository
from app.schemas.certificat import EligibiliteCertificat, CertificatVerification,CertificatDetaille

SCORE_MINIMUM_REQUIS = 50.0  # % moyen minimum aux quiz pour valider la formation


class CertificatService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = CertificatRepository(db)
        self.formation_repository = FormationRepository(db)
        self.progression_repository = ProgressionRepository(db)

    def check_eligibilite(self, formation_id: uuid.UUID, user_id: uuid.UUID) -> EligibiliteCertificat:
        inscription = self.progression_repository.get_inscription(user_id, formation_id)
        progression_percent = inscription.progression_percent if inscription else 0.0
        score_moyen = self.repository.get_score_moyen_quiz(user_id, formation_id)

        if progression_percent < 100:
            return EligibiliteCertificat(
                eligible=False,
                progression_percent=progression_percent,
                score_moyen_quiz=score_moyen,
                raison="La formation n'est pas encore terminée à 100%.",
            )

        if score_moyen is not None and score_moyen < SCORE_MINIMUM_REQUIS:
            return EligibiliteCertificat(
                eligible=False,
                progression_percent=progression_percent,
                score_moyen_quiz=score_moyen,
                raison=f"Le score moyen aux quiz ({score_moyen:.0f}%) est inférieur au minimum requis ({SCORE_MINIMUM_REQUIS:.0f}%).",
            )

        return EligibiliteCertificat(
            eligible=True, progression_percent=progression_percent, score_moyen_quiz=score_moyen
        )

    def get_or_create_certificat(self, formation_id: uuid.UUID, user, db: Session) -> Certificat:
        eligibilite = self.check_eligibilite(formation_id, user.id)
        if not eligibilite.eligible:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, eligibilite.raison)

        existing = self.repository.get_by_user_and_formation(user.id, formation_id)
        if existing:
            return existing

        certificat = self.repository.create(Certificat(user_id=user.id, formation_id=formation_id))

        # Notifie l'obtention (uniquement à la première génération)
        from app.services.notification_service import NotificationService
        from app.models.notification import TypeNotification
        formation = self.formation_repository.get_by_id(formation_id) if hasattr(self, "formation_repository") else None
        NotificationService(self.db, self.email_service if hasattr(self, "email_service") else None).notify(
            user_id=user.id, type=TypeNotification.CERTIFICAT,
            titre="🏆 Nouveau certificat obtenu !",
            contenu="Félicitations, tu as terminé une formation avec succès.",
            lien="/certificats",
        ) if hasattr(self, "email_service") else None

        # Attribue automatiquement les badges de certificat & formation terminée
        try:
            from app.services.badge_service import BadgeService
            BadgeService(self.db).check_and_award(user.id)
        except Exception:
            pass  # ne bloque jamais la génération du certificat

        return certificat

    def generate_pdf(self, certificat: Certificat, user, formation) -> bytes:
        buffer = BytesIO()
        width, height = landscape(A4)
        c = canvas.Canvas(buffer, pagesize=landscape(A4))

    # Fond léger
        c.setFillColor(HexColor("#EFF6FF"))
        c.rect(0, 0, width, height, fill=1, stroke=0)

    # Bordure décorative
        c.setStrokeColor(HexColor("#3B7FF5"))
        c.setLineWidth(6)
        marge = 1.5 * cm
        c.rect(marge, marge, width - 2 * marge, height - 2 * marge, fill=0, stroke=1)

    # Emoji trophée (texte simple, pas d'image nécessaire)
        c.setFont("Helvetica-Bold", 40)
        c.setFillColor(HexColor("#F59E0B"))
        c.drawCentredString(width / 2, height - 4.5 * cm, "★")

    # Titre
        c.setFont("Helvetica-Bold", 30)
        c.setFillColor(HexColor("#1E293B"))
        c.drawCentredString(width / 2, height - 6 * cm, "Certificat de réussite")

    # Sous-titre CNIPE
        c.setFont("Helvetica", 13)
        c.setFillColor(HexColor("#64748B"))
        c.drawCentredString(width / 2, height - 7 * cm, "CNIPE — Centre National de l'Informatique Pour Enfants")

    # "décerné à"
        c.setFont("Helvetica", 14)
        c.drawCentredString(width / 2, height - 9 * cm, "Ce certificat est décerné à")

    # Nom de l'apprenant
        c.setFont("Helvetica-Bold", 26)
        c.setFillColor(HexColor("#3B7FF5"))
        c.drawCentredString(width / 2, height - 10.5 * cm, user.full_name)

    # "pour avoir complété..."
        c.setFont("Helvetica", 14)
        c.setFillColor(HexColor("#64748B"))
        c.drawCentredString(width / 2, height - 12 * cm, "pour avoir complété avec succès la formation")

    # Titre de la formation
        c.setFont("Helvetica-Oblique", 18)
        c.setFillColor(HexColor("#1E293B"))
        c.drawCentredString(width / 2, height - 13.5 * cm, f"« {formation.titre} »")

    # Pied de page : date + code de vérification
        c.setFont("Helvetica", 10)
        c.setFillColor(HexColor("#9CA3AF"))
        c.drawString(marge + 1 * cm, marge + 1 * cm, f"Délivré le {certificat.delivre_le.strftime('%d/%m/%Y')}")
        c.drawRightString(
            width - marge - 1 * cm, marge + 1 * cm,
            f"Code de vérification : {certificat.code_verification}",
        )

        c.showPage()
        c.save()

        pdf_bytes = buffer.getvalue()
        buffer.close()
        return pdf_bytes

    
    def verify(self, code: uuid.UUID) -> CertificatVerification:
        certificat = self.repository.get_by_code(code)
        if not certificat:
            return CertificatVerification(valide=False)
        return CertificatVerification(
            valide=True,
            nom_apprenant=certificat.user.full_name,
            titre_formation=certificat.formation.titre,
            delivre_le=certificat.delivre_le,
        )
    def list_scoped_certificats(self, current_user) -> list[CertificatDetaille]:
        certificats = self.repository.list_scoped(current_user)
        return [
            CertificatDetaille(
            id=c.id, code_verification=c.code_verification, delivre_le=c.delivre_le,
            apprenant_nom=c.user.full_name, formation_titre=c.formation.titre,
        )
        for c in certificats
    ]

    def list_certificats(self, user_id) -> list[CertificatDetaille]:
        certificats = self.repository.list_for_user(user_id)
        return [
        CertificatDetaille(
            id=c.id, code_verification=c.code_verification, delivre_le=c.delivre_le,
            apprenant_nom=c.user.full_name, formation_titre=c.formation.titre,
        )
        for c in certificats
    ]