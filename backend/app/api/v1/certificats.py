import uuid

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_role
from app.database.session import get_db
from app.models.user import User, UserRole
from app.schemas.certificat import EligibiliteCertificat, CertificatRead, CertificatVerification
from app.services.certificat_service import CertificatService
from app.services.formation_service import FormationService
from app.schemas.certificat import CertificatDetaille
router = APIRouter(tags=["Certificats"])


@router.get("/formations/{formation_id}/eligibilite-certificat", response_model=EligibiliteCertificat)
def check_eligibilite(formation_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return CertificatService(db).check_eligibilite(formation_id, current_user.id)


@router.post("/formations/{formation_id}/certificat")
def download_certificat(formation_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    service = CertificatService(db)
    certificat = service.get_or_create_certificat(formation_id, current_user, db)
    formation = FormationService(db).get_formation_detail(formation_id)
    pdf_bytes = service.generate_pdf(certificat, current_user, formation)

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="certificat-{formation.titre}.pdf"'},
    )

@router.get("/certificats/verify/{code}", response_model=CertificatVerification)
def verify_certificat(code: uuid.UUID, db: Session = Depends(get_db)):
    # Route volontairement SANS authentification — un tiers (employeur, école)
    # doit pouvoir vérifier un certificat sans avoir de compte sur la plateforme.
    return CertificatService(db).verify(code)
# Modifie la route existante :
@router.get("/certificats/mes-certificats", response_model=list[CertificatDetaille])
def list_my_certificats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return CertificatService(db).list_certificats(current_user.id)

# Ajoute cette nouvelle route :
@router.get("/certificats", response_model=list[CertificatDetaille],
            dependencies=[Depends(require_role(UserRole.ADMIN, UserRole.RESPONSABLE, UserRole.FORMATEUR))])
def list_certificats_supervision(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return CertificatService(db).list_scoped_certificats(current_user)