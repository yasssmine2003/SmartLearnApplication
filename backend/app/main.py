from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1 import auth, users, agences,formations,progression,activites,certificats,dashboard,ressources, conversations,notifications,tuteur_ia,evaluations, badges,recommendations

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
)
print(f"FRONTEND_URL configuré : '{settings.FRONTEND_URL}'")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(agences.router, prefix="/api/v1")
app.include_router(formations.router, prefix="/api/v1")
app.include_router(progression.router, prefix="/api/v1")
app.include_router(activites.router, prefix="/api/v1")
app.include_router(certificats.router, prefix="/api/v1")
app.include_router(dashboard.router, prefix="/api/v1")
app.include_router(ressources.router, prefix="/api/v1")
app.include_router(conversations.router, prefix="/api/v1")
app.include_router(notifications.router, prefix="/api/v1")
app.include_router(tuteur_ia.router, prefix="/api/v1")
app.include_router(evaluations.router, prefix="/api/v1")
app.include_router(badges.router, prefix="/api/v1")
app.include_router(recommendations.router, prefix="/api/v1")
@app.get("/health")
def health_check():
    return {"status": "ok", "app": settings.APP_NAME}
