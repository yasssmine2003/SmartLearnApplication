import mimetypes
from pathlib import Path
from uuid import UUID

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.storage import StorageService
from app.core.upload_config import ALLOWED_EXTENSIONS, MAX_SIZE_MB
from app.models.formation import Ressource, TypeRessource
from app.models.user import User, UserRole
from app.repositories.ressource_repository import RessourceRepository
from app.repositories.formation_repository import FormationRepository
from app.schemas.formation import RessourceLienCreate


class RessourceService:
    def __init__(self, db: Session, storage: StorageService):
        self.db = db
        self.storage = storage
        self.repository = RessourceRepository(db)
        self.formation_repository = FormationRepository(db)

    def _check_ownership(self, cours, current_user: User):
        formation = cours.chapitre.module.formation   # ← était cours.module.formation
        if current_user.role != UserRole.ADMIN and formation.formateur_id != current_user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Vous n'êtes pas propriétaire de cette formation.")
    def _validate_file(self, file: UploadFile, type_ressource: TypeRessource):
        extension = Path(file.filename).suffix.lower()

        allowed = ALLOWED_EXTENSIONS.get(type_ressource, set())
        if extension not in allowed:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                f"Extension '{extension}' non autorisée pour le type '{type_ressource.value}'. "
                f"Extensions acceptées : {', '.join(sorted(allowed))}",
            )

        # Vérification de la taille : on lit la position de fin du flux sans tout charger en mémoire
        file.file.seek(0, 2)  # se positionne à la fin du fichier
        taille_octets = file.file.tell()
        file.file.seek(0)  # revient au début pour la lecture réelle plus tard

        max_octets = MAX_SIZE_MB.get(type_ressource, 20) * 1024 * 1024
        if taille_octets > max_octets:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                f"Fichier trop volumineux ({taille_octets / 1024 / 1024:.1f} Mo). "
                f"Maximum autorisé : {MAX_SIZE_MB.get(type_ressource, 20)} Mo.",
            )

    def upload_file(
        self, cours_id: UUID, titre: str, type_ressource: TypeRessource, file: UploadFile, current_user: User
    ) -> Ressource:
        cours = self.formation_repository.get_cours(cours_id)
        if not cours:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Cours introuvable.")
        self._check_ownership(cours, current_user)

        if type_ressource == TypeRessource.LIEN:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Utilisez l'endpoint dédié pour ajouter un lien.")

        self._validate_file(file, type_ressource)

        formation_id, module_id, _ = self.repository.get_storage_path_components(cours_id)
        relative_dir = f"formations/{formation_id}/modules/{module_id}/cours/{cours_id}"

        chemin_stockage, taille_octets = self.storage.save(file.file, relative_dir, file.filename)
        mime_type = file.content_type or mimetypes.guess_type(file.filename)[0]

        ressource = Ressource(
            titre=titre,
            type=type_ressource,
            chemin_stockage=chemin_stockage,
            nom_fichier_original=file.filename,
            taille_octets=taille_octets,
            mime_type=mime_type,
            uploaded_by_id=current_user.id,
            cours_id=cours_id,
        )
        return self.repository.create(ressource)

    def create_lien(self, cours_id: UUID, data: RessourceLienCreate, current_user: User) -> Ressource:
        cours = self.formation_repository.get_cours(cours_id)
        if not cours:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Cours introuvable.")
        self._check_ownership(cours, current_user)

        ressource = Ressource(
            titre=data.titre, type=TypeRessource.LIEN, url=data.url,
            uploaded_by_id=current_user.id, cours_id=cours_id,
        )
        return self.repository.create(ressource)

    def replace_file(self, ressource_id: UUID, file: UploadFile, current_user: User) -> Ressource:
        ressource = self.repository.get_by_id(ressource_id)
        if not ressource:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Ressource introuvable.")
        self._check_ownership(ressource.cours, current_user)

        if ressource.type == TypeRessource.LIEN:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Impossible de remplacer un fichier pour une ressource de type lien.")

        self._validate_file(file, ressource.type)

        # Supprime l'ancien fichier physique avant d'écrire le nouveau
        if ressource.chemin_stockage:
            self.storage.delete(ressource.chemin_stockage)

        formation_id, module_id, _ = self.repository.get_storage_path_components(ressource.cours_id)
        relative_dir = f"formations/{formation_id}/modules/{module_id}/cours/{ressource.cours_id}"
        chemin_stockage, taille_octets = self.storage.save(file.file, relative_dir, file.filename)

        ressource.chemin_stockage = chemin_stockage
        ressource.nom_fichier_original = file.filename
        ressource.taille_octets = taille_octets
        ressource.mime_type = file.content_type or mimetypes.guess_type(file.filename)[0]
        return self.repository.update(ressource)

    def delete_ressource(self, ressource_id: UUID, current_user: User) -> None:
        ressource = self.repository.get_by_id(ressource_id)
        if not ressource:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Ressource introuvable.")
        self._check_ownership(ressource.cours, current_user)

        if ressource.chemin_stockage:
            self.storage.delete(ressource.chemin_stockage)
        self.repository.delete(ressource)

    def get_ressource_for_download(self, ressource_id: UUID, current_user: User) -> Ressource:
        ressource = self.repository.get_by_id(ressource_id)
        if not ressource:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Ressource introuvable.")
        # Pas de check ownership strict ici : un apprenant doit pouvoir télécharger
        # une ressource d'une formation à laquelle il est inscrit (Sprint 5).
        # On vérifie au minimum que la formation est publiée pour un non-formateur/admin.
        formation = ressource.cours.chapitre.module.formation
        if current_user.role == UserRole.APPRENANT and formation.statut.value != "publiee":
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Cette ressource n'est pas accessible.")
        return ressource
