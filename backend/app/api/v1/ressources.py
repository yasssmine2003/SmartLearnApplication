from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_current_user_for_media, get_storage
from app.core.storage import StorageService
from app.database.session import get_db
from app.models.formation import TypeRessource
from app.models.user import User
from app.schemas.formation import RessourceRead, RessourceLienCreate
from app.services.ressource_service import RessourceService

router = APIRouter(tags=["Ressources"])


def get_ressource_service(db: Session = Depends(get_db), storage: StorageService = Depends(get_storage)) -> RessourceService:
    return RessourceService(db, storage)


@router.post("/cours/{cours_id}/ressources/upload", response_model=RessourceRead, status_code=201)
def upload_ressource(
    cours_id: UUID,
    titre: str = Form(...),
    type: TypeRessource = Form(...),
    file: UploadFile = File(...),
    service: RessourceService = Depends(get_ressource_service),
    current_user: User = Depends(get_current_user),
):
    return service.upload_file(cours_id, titre, type, file, current_user)


@router.post("/cours/{cours_id}/ressources/lien", response_model=RessourceRead, status_code=201)
def create_lien_ressource(
    cours_id: UUID,
    data: RessourceLienCreate,
    service: RessourceService = Depends(get_ressource_service),
    current_user: User = Depends(get_current_user),
):
    return service.create_lien(cours_id, data, current_user)


@router.put("/ressources/{ressource_id}/replace", response_model=RessourceRead)
def replace_ressource_file(
    ressource_id: UUID,
    file: UploadFile = File(...),
    service: RessourceService = Depends(get_ressource_service),
    current_user: User = Depends(get_current_user),
):
    return service.replace_file(ressource_id, file, current_user)


@router.delete("/ressources/{ressource_id}", status_code=204)
def delete_ressource(
    ressource_id: UUID,
    service: RessourceService = Depends(get_ressource_service),
    current_user: User = Depends(get_current_user),
):
    service.delete_ressource(ressource_id, current_user)


@router.get("/ressources/{ressource_id}/download")
def download_ressource(
    ressource_id: UUID,
    service: RessourceService = Depends(get_ressource_service),
    storage: StorageService = Depends(get_storage),
    current_user: User = Depends(get_current_user_for_media),
):
    ressource = service.get_ressource_for_download(ressource_id, current_user)
    full_path = storage.get_absolute_path(ressource.chemin_stockage)
    return FileResponse(
        path=full_path,
        filename=ressource.nom_fichier_original,
        media_type=ressource.mime_type or "application/octet-stream",
    )