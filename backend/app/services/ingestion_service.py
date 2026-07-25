from pathlib import Path
from uuid import UUID

from fastapi import HTTPException, status
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaEmbeddings
from sqlalchemy.orm import Session

from app.core.rag_config import FAISS_INDEX_ROOT, OLLAMA_BASE_URL, EMBEDDING_MODEL, CHUNK_SIZE, CHUNK_OVERLAP
from app.core.storage import StorageService
from app.models.formation import Formation, TypeRessource
from app.models.user import User, UserRole
from app.repositories.formation_repository import FormationRepository


class IngestionService:
    def __init__(self, db: Session, storage: StorageService):
        self.db = db
        self.storage = storage
        self.formation_repository = FormationRepository(db)
        self.embeddings = OllamaEmbeddings(model=EMBEDDING_MODEL, base_url=OLLAMA_BASE_URL)

    def _get_index_path(self, formation_id: UUID) -> Path:
        return FAISS_INDEX_ROOT / str(formation_id)

    def ingest_formation(self, formation_id: UUID, current_user: User) -> dict:
        """Extrait le texte de tous les PDF de la formation, construit (ou reconstruit) son index FAISS."""
        formation = self.formation_repository.get_with_full_tree(formation_id)
        if not formation:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Formation introuvable.")
        if current_user.role != UserRole.ADMIN and formation.formateur_id != current_user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Vous n'êtes pas propriétaire de cette formation.")

        documents = []
        nb_pdf = 0
        for module in formation.modules:
            for cours in module.cours:
                for ressource in cours.ressources:
                    if ressource.type == TypeRessource.PDF and ressource.chemin_stockage:
                        full_path = self.storage.get_absolute_path(ressource.chemin_stockage)
                        if not full_path.exists():
                            continue
                        loader = PyPDFLoader(str(full_path))
                        pages = loader.load()
                        for page in pages:
                            page.metadata["source_titre"] = ressource.titre
                            page.metadata["cours_titre"] = cours.titre
                        documents.extend(pages)
                        nb_pdf += 1

        if not documents:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "Aucun PDF trouvé dans cette formation. Ajoute au moins une ressource PDF avant d'activer le tuteur IA.",
            )

        splitter = RecursiveCharacterTextSplitter(chunk_size=CHUNK_SIZE, chunk_overlap=CHUNK_OVERLAP)
        chunks = splitter.split_documents(documents)

        vectorstore = FAISS.from_documents(chunks, self.embeddings)

        index_path = self._get_index_path(formation_id)
        index_path.mkdir(parents=True, exist_ok=True)
        vectorstore.save_local(str(index_path))

        return {"nb_pdf_traites": nb_pdf, "nb_chunks": len(chunks)}

    def is_ready(self, formation_id: UUID) -> bool:
        index_path = self._get_index_path(formation_id)
        return (index_path / "index.faiss").exists()