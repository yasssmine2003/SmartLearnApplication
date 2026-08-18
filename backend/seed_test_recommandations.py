"""
═══════════════════════════════════════════════════════════════════════
  SEED TEST — Système de Recommandation SmartLearn Kids
═══════════════════════════════════════════════════════════════════════

Ce script injecte des données réalistes pour tester TOUS les aspects
de l'algorithme de recommandation hybride V2 :

  ✅ TF-IDF (similarité de contenu textuel)
  ✅ Profil d'intérêt par catégorie (scores quiz)
  ✅ Compatibilité de niveau (débutant / intermédiaire / avancé)
  ✅ Popularité (nombre d'inscriptions globales)
  ✅ Filtrage des prérequis
  ✅ Cold start (nouvel apprenant sans historique)

─── PROFILS DE TEST ───

  👦 Lucas (apprenant1@test.com) — Fan de Scratch, débutant
     • Inscrit à 2 formations Scratch, quiz à 85% en Scratch
     • Devrait recevoir : formations Scratch/Algo proches + débutant

  👧 Amina (apprenant2@test.com) — Experte Python, intermédiaire
     • Inscrit à 2 formations Python, quiz à 90% en Python
     • Devrait recevoir : formations Python/IA avancées

  🆕 Youssef (apprenant3@test.com) — Cold start, aucune donnée
     • Aucune inscription, aucun quiz
     • Devrait recevoir : formations populaires + débutant

Usage :
  cd backend
  python seed_test_recommandations.py
═══════════════════════════════════════════════════════════════════════
"""

import uuid
import sys
import os
from datetime import datetime, timezone

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.models.user import User, UserRole
from app.models.agence import Agence
from app.models.formation import (
    Formation, Module, Chapitre, Cours, Ressource,
    StatutFormation, CategorieFormation, NiveauFormation,
)
from app.models.activite import Activite, Soumission, TypeActivite, Question
from app.models.progression import Inscription
from app.core.security import hash_password


# ═══════════════════════════════════════════════════
#  HELPERS
# ═══════════════════════════════════════════════════

def get_or_create_user(db, email, role, full_name, password="password123"):
    user = db.query(User).filter(User.email == email).first()
    if user:
        print(f"    → Existant : {email}")
        return user
    user = User(
        id=uuid.uuid4(),
        email=email,
        full_name=full_name,
        role=role,
        hashed_password=hash_password(password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    print(f"    ✓ Créé : {email} ({role.value})")
    return user


def create_formation_complete(db, formateur_id, titre, description, categorie, niveau, prerequis_id=None):
    """Crée une formation publiée avec 1 module → 1 chapitre → 2 cours → 1 quiz."""
    existing = db.query(Formation).filter(Formation.titre == titre).first()
    if existing:
        print(f"    → Existante : {titre}")
        return existing

    formation = Formation(
        id=uuid.uuid4(),
        titre=titre,
        description=description,
        statut=StatutFormation.PUBLIEE,
        formateur_id=formateur_id,
        categorie=categorie,
        niveau=niveau,
        prerequis_formation_id=prerequis_id,
    )
    db.add(formation)
    db.flush()

    module = Module(id=uuid.uuid4(), titre=f"Module principal - {titre[:30]}", ordre=0, formation_id=formation.id)
    db.add(module)
    db.flush()

    chapitre = Chapitre(id=uuid.uuid4(), titre=f"Chapitre 1 - Introduction", ordre=0, module_id=module.id)
    db.add(chapitre)
    db.flush()

    cours1 = Cours(id=uuid.uuid4(), titre=f"Leçon 1 - Découverte", description=f"Introduction à {titre}", ordre=0, chapitre_id=chapitre.id)
    cours2 = Cours(id=uuid.uuid4(), titre=f"Leçon 2 - Pratique", description=f"Exercices pratiques de {titre}", ordre=1, chapitre_id=chapitre.id)
    db.add_all([cours1, cours2])
    db.flush()

    # Créer un quiz avec 3 questions sur le premier cours
    quiz = Activite(
        id=uuid.uuid4(),
        titre=f"Quiz - {titre[:40]}",
        type=TypeActivite.QUIZ,
        consigne=f"Teste tes connaissances sur {titre}",
        cours_id=cours1.id,
    )
    db.add(quiz)
    db.flush()

    questions = [
        Question(id=uuid.uuid4(), texte=f"Question 1 sur {categorie.value}", choix=["A", "B", "C", "D"], reponse_correcte=0, activite_id=quiz.id),
        Question(id=uuid.uuid4(), texte=f"Question 2 sur {categorie.value}", choix=["A", "B", "C", "D"], reponse_correcte=1, activite_id=quiz.id),
        Question(id=uuid.uuid4(), texte=f"Question 3 sur {categorie.value}", choix=["A", "B", "C", "D"], reponse_correcte=2, activite_id=quiz.id),
    ]
    db.add_all(questions)
    db.flush()

    db.commit()
    print(f"    ✓ Formation créée : {titre} [{categorie.value}/{niveau.value}]")
    return formation


def create_inscription(db, user_id, formation_id, progression=0.0):
    existing = db.query(Inscription).filter(
        Inscription.user_id == user_id,
        Inscription.formation_id == formation_id,
    ).first()
    if existing:
        existing.progression_percent = progression
        db.commit()
        return existing

    insc = Inscription(
        id=uuid.uuid4(),
        user_id=user_id,
        formation_id=formation_id,
        progression_percent=progression,
    )
    db.add(insc)
    db.commit()
    return insc


def submit_quiz(db, user_id, formation, score):
    """Soumet un quiz pour une formation avec un score donné (0-100)."""
    # Trouver le quiz de cette formation
    quiz = (
        db.query(Activite)
        .join(Cours, Cours.id == Activite.cours_id)
        .join(Chapitre, Chapitre.id == Cours.chapitre_id)
        .join(Module, Module.id == Chapitre.module_id)
        .filter(
            Module.formation_id == formation.id,
            Activite.type == TypeActivite.QUIZ,
        )
        .first()
    )
    if not quiz:
        print(f"      ⚠ Aucun quiz trouvé pour {formation.titre}")
        return

    existing = db.query(Soumission).filter(
        Soumission.user_id == user_id,
        Soumission.activite_id == quiz.id,
    ).first()
    if existing:
        existing.score = score
        db.commit()
        return

    soumission = Soumission(
        id=uuid.uuid4(),
        user_id=user_id,
        activite_id=quiz.id,
        reponses=[0, 1, 2],
        score=score,
        submitted_at=datetime.now(timezone.utc),
    )
    db.add(soumission)
    db.commit()


# ═══════════════════════════════════════════════════
#  MAIN
# ═══════════════════════════════════════════════════

def run():
    db = SessionLocal()

    print("\n" + "═" * 60)
    print("  🧪 SEED TEST — Système de Recommandation")
    print("═" * 60)

    # ─────────────────────────────────────────────
    #  ÉTAPE 1 : Créer les utilisateurs
    # ─────────────────────────────────────────────
    print("\n🔐 ÉTAPE 1 — Utilisateurs\n")

    formateur = get_or_create_user(db, "formateur.reco@test.com", UserRole.FORMATEUR, "Prof. Karim Alami")
    lucas     = get_or_create_user(db, "apprenant1@test.com", UserRole.APPRENANT, "Lucas Petit")
    amina     = get_or_create_user(db, "apprenant2@test.com", UserRole.APPRENANT, "Amina Benali")
    youssef   = get_or_create_user(db, "apprenant3@test.com", UserRole.APPRENANT, "Youssef Moussaoui")

    # ─────────────────────────────────────────────
    #  ÉTAPE 2 : Créer les formations (8 au total)
    # ─────────────────────────────────────────────
    print("\n📚 ÉTAPE 2 — Formations (8 formations, 6 catégories)\n")

    # ── SCRATCH ──
    f_scratch1 = create_formation_complete(
        db, formateur.id,
        "Scratch : Anime tes premiers personnages",
        "Apprends à créer des animations et des jeux interactifs avec Scratch. "
        "Découvre les blocs de mouvement, les costumes, les sons et les boucles. "
        "Parfait pour les enfants qui commencent la programmation visuelle.",
        CategorieFormation.SCRATCH, NiveauFormation.DEBUTANT,
    )
    f_scratch2 = create_formation_complete(
        db, formateur.id,
        "Scratch Avancé : Crée ton propre jeu vidéo",
        "Construis un jeu vidéo complet avec Scratch : gestion des scores, "
        "des niveaux, des collisions et des effets sonores. Pour ceux qui "
        "maîtrisent déjà les bases de Scratch.",
        CategorieFormation.SCRATCH, NiveauFormation.INTERMEDIAIRE,
        prerequis_id=f_scratch1.id,
    )

    # ── PYTHON ──
    f_python1 = create_formation_complete(
        db, formateur.id,
        "Python pour débutants : Variables et boucles",
        "Initie-toi au langage Python avec des exercices amusants. "
        "Apprends les variables, les types de données, les conditions "
        "et les boucles for/while. Idéal pour commencer le code textuel.",
        CategorieFormation.PYTHON, NiveauFormation.DEBUTANT,
    )
    f_python2 = create_formation_complete(
        db, formateur.id,
        "Python Intermédiaire : Fonctions et structures de données",
        "Approfondir Python avec les fonctions, les listes, les dictionnaires "
        "et la programmation orientée objet. Crée tes premiers projets "
        "autonomes en Python.",
        CategorieFormation.PYTHON, NiveauFormation.INTERMEDIAIRE,
        prerequis_id=f_python1.id,
    )

    # ── ALGORITHMES ──
    f_algo = create_formation_complete(
        db, formateur.id,
        "Algorithmes et logique : Penser comme un développeur",
        "Développe ta pensée algorithmique à travers des défis logiques, "
        "des organigrammes et des pseudo-codes. Apprends le tri, la recherche "
        "et la résolution de problèmes pas à pas.",
        CategorieFormation.ALGORITHMES, NiveauFormation.DEBUTANT,
    )

    # ── ROBOTIQUE ──
    f_robotique = create_formation_complete(
        db, formateur.id,
        "Robotique : Construis et programme ton premier robot",
        "Découvre la robotique en construisant et programmant un robot simple. "
        "Capteurs, moteurs, Arduino et programmation embarquée. "
        "Une formation hands-on pour les makers en herbe.",
        CategorieFormation.ROBOTIQUE, NiveauFormation.INTERMEDIAIRE,
    )

    # ── IA ──
    f_ia = create_formation_complete(
        db, formateur.id,
        "Intelligence Artificielle : Découvre le Machine Learning",
        "Comprends les bases de l'intelligence artificielle et du machine learning. "
        "Classification, régression, réseaux de neurones expliqués simplement "
        "avec des exemples visuels et des expériences interactives.",
        CategorieFormation.IA, NiveauFormation.AVANCE,
    )

    # ── CYBERSÉCURITÉ ──
    f_cyber = create_formation_complete(
        db, formateur.id,
        "Cybersécurité : Protège tes données en ligne",
        "Apprends à protéger tes informations personnelles sur Internet. "
        "Mots de passe, phishing, VPN, chiffrement et bonnes pratiques "
        "de sécurité numérique pour les jeunes.",
        CategorieFormation.CYBERSECURITE, NiveauFormation.DEBUTANT,
    )

    all_formations = [f_scratch1, f_scratch2, f_python1, f_python2, f_algo, f_robotique, f_ia, f_cyber]

    # ─────────────────────────────────────────────
    #  ÉTAPE 3 : Profil LUCAS (Fan Scratch, débutant)
    # ─────────────────────────────────────────────
    print("\n👦 ÉTAPE 3 — Profil Lucas (Fan Scratch, débutant)\n")

    # Inscriptions + progression
    create_inscription(db, lucas.id, f_scratch1.id, progression=75.0)
    print(f"    ✓ Inscrit à '{f_scratch1.titre}' — 75% progression")
    create_inscription(db, lucas.id, f_algo.id, progression=30.0)
    print(f"    ✓ Inscrit à '{f_algo.titre}' — 30% progression")

    # Quiz : excellent en Scratch (85%), moyen en Algo (55%)
    submit_quiz(db, lucas.id, f_scratch1, score=85.0)
    print(f"    ✓ Quiz Scratch : 85/100")
    submit_quiz(db, lucas.id, f_algo, score=55.0)
    print(f"    ✓ Quiz Algo : 55/100")

    # ─────────────────────────────────────────────
    #  ÉTAPE 4 : Profil AMINA (Experte Python, intermédiaire)
    # ─────────────────────────────────────────────
    print("\n👧 ÉTAPE 4 — Profil Amina (Experte Python, intermédiaire)\n")

    # Inscriptions + progression
    create_inscription(db, amina.id, f_python1.id, progression=100.0)
    print(f"    ✓ Inscrite à '{f_python1.titre}' — 100% (terminé)")
    create_inscription(db, amina.id, f_python2.id, progression=60.0)
    print(f"    ✓ Inscrite à '{f_python2.titre}' — 60% progression")
    create_inscription(db, amina.id, f_algo.id, progression=45.0)
    print(f"    ✓ Inscrite à '{f_algo.titre}' — 45% progression")

    # Quiz : excellente en Python (90%), bonne en Algo (70%)
    submit_quiz(db, amina.id, f_python1, score=95.0)
    print(f"    ✓ Quiz Python 1 : 95/100")
    submit_quiz(db, amina.id, f_python2, score=88.0)
    print(f"    ✓ Quiz Python 2 : 88/100")
    submit_quiz(db, amina.id, f_algo, score=70.0)
    print(f"    ✓ Quiz Algo : 70/100")

    # ─────────────────────────────────────────────
    #  ÉTAPE 5 : Profil YOUSSEF (Cold Start)
    # ─────────────────────────────────────────────
    print("\n🆕 ÉTAPE 5 — Profil Youssef (Cold Start — aucune donnée)\n")
    print("    → Aucune inscription, aucun quiz")
    print("    → L'algorithme doit se rabattre sur popularité + niveau débutant")

    # ─────────────────────────────────────────────
    #  ÉTAPE 6 : Booster la popularité de certaines formations
    # ─────────────────────────────────────────────
    print("\n📊 ÉTAPE 6 — Popularité (inscriptions fictives)\n")

    # Créer des apprenants fictifs pour booster la popularité
    for i in range(1, 6):
        fake = get_or_create_user(db, f"fake{i}@test.com", UserRole.APPRENANT, f"Fake User {i}")
        # f_scratch1 = très populaire (5 inscrits supplémentaires)
        create_inscription(db, fake.id, f_scratch1.id, progression=float(i * 15))
        # f_python1 = populaire (5 inscrits supplémentaires)
        create_inscription(db, fake.id, f_python1.id, progression=float(i * 10))
        # f_cyber = moyennement populaire (3 inscrits supplémentaires)
        if i <= 3:
            create_inscription(db, fake.id, f_cyber.id, progression=float(i * 20))

    print("    ✓ Scratch Débutant : ~7 inscrits (très populaire)")
    print("    ✓ Python Débutant  : ~7 inscrits (populaire)")
    print("    ✓ Cybersécurité    : ~4 inscrits (moyen)")
    print("    ✓ Autres           : 1-3 inscrits (peu populaire)")

    db.commit()
    db.close()

    # ─────────────────────────────────────────────
    #  RÉSUMÉ
    # ─────────────────────────────────────────────
    print("\n" + "═" * 60)
    print("  ✅ SEED TERMINÉ — Données de test injectées")
    print("═" * 60)

    print("""
┌─────────────────────────────────────────────────────────────┐
│  🔑 COMPTES DE TEST                                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  👦 Lucas   — apprenant1@test.com / password123             │
│     Fan Scratch · Débutant · 2 formations · 2 quiz          │
│                                                             │
│  👧 Amina   — apprenant2@test.com / password123             │
│     Experte Python · Intermédiaire · 3 formations · 3 quiz  │
│                                                             │
│  🆕 Youssef — apprenant3@test.com / password123             │
│     Cold Start · Aucune donnée · Test du fallback           │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  📚 FORMATIONS CRÉÉES (8)                                   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  🎨 Scratch Débutant     — "Anime tes personnages"          │
│  🎨 Scratch Intermédiaire — "Crée ton jeu vidéo" (prérequis)│
│  🐍 Python Débutant      — "Variables et boucles"           │
│  🐍 Python Intermédiaire — "Fonctions et structures"        │
│  🧩 Algo Débutant        — "Penser comme un développeur"    │
│  🤖 Robotique Inter.     — "Construis ton robot"            │
│  🧠 IA Avancé            — "Découvre le ML"                 │
│  🔐 Cyber Débutant       — "Protège tes données"            │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  🎯 RECOMMANDATIONS ATTENDUES                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  👦 Lucas (Scratch fan, débutant) devrait voir :            │
│     1. Scratch Avancé (intérêt Scratch élevé + prérequis OK)│
│     2. Python Débutant (populaire + niveau compatible)      │
│     3. Cybersécurité Débutant (niveau compatible)           │
│     ⛔ PAS : formations déjà inscrites                      │
│     ⛔ PAS : IA Avancé (niveau trop élevé)                  │
│                                                             │
│  👧 Amina (Python expert, intermédiaire) devrait voir :     │
│     1. IA Avancé (contenu similaire Python + score élevé)   │
│     2. Robotique Inter. (niveau compatible)                 │
│     3. Scratch / Cyber (diversification)                    │
│     ⛔ PAS : formations déjà inscrites (Python1/2, Algo)    │
│                                                             │
│  🆕 Youssef (cold start) devrait voir :                     │
│     1. Scratch Débutant (très populaire + débutant)         │
│     2. Python Débutant (populaire + débutant)               │
│     3. Algo/Cyber Débutant (niveau compatible)              │
│     ⛔ PAS : formations intermédiaires/avancées en priorité  │
│                                                             │
└─────────────────────────────────────────────────────────────┘

🔗 Pour tester, connecte-toi sur http://localhost:5173/login
   puis va dans Cours pour voir les recommandations.
""")


if __name__ == "__main__":
    run()
