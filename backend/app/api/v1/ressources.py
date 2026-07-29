import os
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, UploadFile, Request, HTTPException, status
from fastapi.responses import FileResponse, StreamingResponse, Response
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
    request: Request,
    service: RessourceService = Depends(get_ressource_service),
    storage: StorageService = Depends(get_storage),
    current_user: User = Depends(get_current_user_for_media),
):
    ressource = service.get_ressource_for_download(ressource_id, current_user)
    if ressource.type == TypeRessource.LIEN:
        raise HTTPException(status_code=400, detail="Les ressources de type lien n'ont pas de fichier à télécharger.")

    file_size = storage.file_size(ressource.chemin_stockage)
    media_type = ressource.mime_type or "application/octet-stream"
    filename = ressource.nom_fichier_original or "fichier"

    range_header = request.headers.get("Range")

    # Pas de Range → retour intégral (comportement précédent)
    if not range_header:
        full_path = storage.get_absolute_path(ressource.chemin_stockage)
        return FileResponse(
            path=full_path,
            filename=filename,
            media_type=media_type,
        )

    # Ex: "bytes=0-1023"
    start, end = 0, file_size - 1
    try:
        range_val = range_header.strip().replace("bytes=", "")
        if "-" in range_val:
            parts = range_val.split("-")
            if parts[0]:
                start = int(parts[0])
            if parts[1]:
                end = int(parts[1])
    except (ValueError, IndexError):
        raise HTTPException(status.HTTP_416_RANGE_NOT_SATISFIABLE)

    # Sécurité : on limite la taille demandée à 10 Mo max par chunk
    max_chunk = 10 * 1024 * 1024
    if end - start + 1 > max_chunk:
        end = start + max_chunk - 1

    if start >= file_size or end >= file_size or start > end:
        raise HTTPException(status.HTTP_416_RANGE_NOT_SATISFIABLE)

    chunk = storage.read_range(ressource.chemin_stockage, start, end)

    return StreamingResponse(
        iter([chunk]),
        status_code=status.HTTP_206_PARTIAL_CONTENT,
        headers={
            "Content-Range": f"bytes {start}-{end}/{file_size}",
            "Accept-Ranges": "bytes",
            "Content-Type": media_type,
            "Content-Disposition": f'inline; filename="{filename}"',
            "Content-Length": str(end - start + 1),
        },
    )
