from app.models.formation import TypeRessource

ALLOWED_EXTENSIONS = {
    TypeRessource.PDF: {".pdf"},
    TypeRessource.VIDEO: {".mp4", ".webm", ".mov"},
    TypeRessource.IMAGE: {".jpg", ".jpeg", ".png", ".gif", ".webp"},
    TypeRessource.DOCUMENT: {".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".txt"},
    TypeRessource.ARCHIVE: {".zip"},
}

MAX_SIZE_MB = {
    TypeRessource.PDF: 20,
    TypeRessource.VIDEO: 500,
    TypeRessource.IMAGE: 5,
    TypeRessource.DOCUMENT: 20,
    TypeRessource.ARCHIVE: 100,
}