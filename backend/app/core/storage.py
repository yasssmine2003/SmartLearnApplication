import shutil
import uuid
from pathlib import Path
from abc import ABC, abstractmethod

STORAGE_ROOT = Path(__file__).resolve().parent.parent.parent / "storage"


class StorageService(ABC):
    @abstractmethod
    def save(self, file_obj, relative_dir: str, original_filename: str) -> tuple[str, int]:
        """Sauvegarde le fichier, renvoie (chemin_relatif_stocké, taille_en_octets)."""
        ...

    @abstractmethod
    def delete(self, relative_path: str) -> None:
        ...

    @abstractmethod
    def get_absolute_path(self, relative_path: str) -> Path:
        ...


class LocalStorageService(StorageService):
    def save(self, file_obj, relative_dir: str, original_filename: str) -> tuple[str, int]:
        safe_name = self._sanitize_filename(original_filename)
        unique_name = f"{uuid.uuid4().hex}__{safe_name}"

        target_dir = STORAGE_ROOT / relative_dir
        target_dir.mkdir(parents=True, exist_ok=True)

        target_path = target_dir / unique_name
        with open(target_path, "wb") as out_file:
            shutil.copyfileobj(file_obj, out_file)

        relative_path = str((Path(relative_dir) / unique_name).as_posix())
        taille = target_path.stat().st_size
        return relative_path, taille

    def delete(self, relative_path: str) -> None:
        full_path = self.get_absolute_path(relative_path)
        if full_path.exists():
            full_path.unlink()

    def get_absolute_path(self, relative_path: str) -> Path:
        return STORAGE_ROOT / relative_path

    def read_range(self, relative_path: str, start: int, end: int) -> bytes:
        """Lit un segment du fichier entre start (inclus) et end (inclus)."""
        full_path = self.get_absolute_path(relative_path)
        if not full_path.exists():
            raise FileNotFoundError(f"Fichier introuvable : {full_path}")
        with open(full_path, "rb") as f:
            f.seek(start)
            chunk_size = end - start + 1
            return f.read(chunk_size)

    def file_size(self, relative_path: str) -> int:
        """Retourne la taille du fichier en octets."""
        return self.get_absolute_path(relative_path).stat().st_size

    @staticmethod
    def _sanitize_filename(filename: str) -> str:
        # Retire tout ce qui n'est pas alphanumérique, point, tiret ou underscore
        import re
        name = Path(filename).name  # retire tout chemin (protection contre "../../etc/passwd")
        return re.sub(r"[^a-zA-Z0-9._-]", "_", name)


def get_storage_service() -> StorageService:
    return LocalStorageService()