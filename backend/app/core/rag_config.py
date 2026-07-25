from pathlib import Path

FAISS_INDEX_ROOT = Path(__file__).resolve().parent.parent.parent / "storage" / "faiss_indexes"
OLLAMA_BASE_URL = "http://localhost:11434"
LLM_MODEL = "llama3.2"
EMBEDDING_MODEL = "nomic-embed-text"
CHUNK_SIZE = 500
CHUNK_OVERLAP = 50