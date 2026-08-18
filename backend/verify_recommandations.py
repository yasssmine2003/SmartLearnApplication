import sys
import os

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.models.user import User
from app.models.agence import Agence
from app.models.formation import Formation, Ressource
from app.services.recommendation_service import RecommendationService

db = SessionLocal()
svc = RecommendationService(db)

test_users = [
    ("apprenant1@test.com", "Lucas (Fan Scratch, Débutant)"),
    ("apprenant2@test.com", "Amina (Experte Python, Intermédiaire)"),
    ("apprenant3@test.com", "Youssef (Nouveau / Cold Start)"),
]

for email, desc in test_users:
    u = db.query(User).filter(User.email == email).first()
    if not u:
        print(f"Utilisateur {email} non trouvé")
        continue
    recs = svc.get_recommandations(u.id, limit=5)
    print("\n" + "=" * 65)
    print(f"🎯 PROFIL : {desc}")
    print(f"   Email: {email} | ID: {u.id}")
    print("=" * 65)
    if not recs:
        print("  Aucune recommandation retournée.")
    for idx, r in enumerate(recs, 1):
        pct = round(r['score'] * 100)
        print(f"  {idx}. [{pct}% match] {r['titre']}")
        print(f"     Catégorie: {r['categorie']} | Niveau: {r['niveau']} | Score: {r['score']}")
        print(f"     💡 Raison: {r['raison']}")

db.close()
