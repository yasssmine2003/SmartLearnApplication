from pathlib import Path
from app.core.config import settings

FAISS_INDEX_ROOT = Path(__file__).resolve().parent.parent.parent / "storage" / "faiss_indexes"

# Embeddings (toujours Ollama)
OLLAMA_BASE_URL = "http://localhost:11434"
EMBEDDING_MODEL = "nomic-embed-text"

# LLM via Groq
GROQ_API_KEY = settings.GROQ_API_KEY
LLM_MODEL = "llama-3.3-70b-versatile"

CHUNK_SIZE = 500
CHUNK_OVERLAP = 50