"""
Script de seed — Génère une formation exemple riche (3 modules, chapitres, cours, ressources liens)
pour tester le CoursPlayer.

Usage :
  cd backend
  python seed_example.py

Cela va :
  1. Créer un formateur (formateur@demo.com / password123) s'il n'existe pas
  2. Créer un apprenant (apprenant@demo.com / password123) s'il n'existe pas
  3. Créer une formation "Fondamentaux du Développement Web" avec arbre complet
  4. Publier la formation
  5. Inscrire l'apprenant
"""

import uuid
import sys
import os

# Ajouter le répertoire backend au PYTHONPATH
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.session import SessionLocal
from app.models.user import User, UserRole
from app.models.agence import Agence  # nécessaire pour la relation User.agence
from app.models.formation import Formation, Module, Chapitre, Cours, Ressource, StatutFormation, TypeRessource
from app.models.activite import Activite  # nécessaire pour la relation Cours.activites
from app.models.progression import Inscription  # importé ici pour être disponible
from app.core.security import hash_password


def get_or_create_user(db, email, role, password="password123", nom="Demo", prenom="User"):
    user = db.query(User).filter(User.email == email).first()
    if user:
        print(f"  → Utilisateur existant : {email}")
        return user
    user = User(
        id=uuid.uuid4(),
        email=email,
        full_name=f"{prenom} {nom}",
        role=role,
        hashed_password=hash_password(password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    print(f"  ✓ Utilisateur créé : {email} ({role.value})")
    return user


def create_ressource_lien(db, cours_id, titre, url, type_ressource=TypeRessource.LIEN):
    r = Ressource(
        id=uuid.uuid4(),
        titre=titre,
        type=type_ressource,
        url=url,
        cours_id=cours_id,
    )
    db.add(r)
    return r


def run():
    db = SessionLocal()

    # ─── 1. Créer les utilisateurs ───
    print("\n🔐 Utilisateurs :")
    formateur = get_or_create_user(db, "formateur@demo.com", UserRole.FORMATEUR, nom="Martin", prenom="Sophie")
    apprenant = get_or_create_user(db, "apprenant@demo.com", UserRole.APPRENANT, nom="Durand", prenom="Lucas")

    # ─── 2. Vérifier si la formation existe déjà ───
    titre_formation = "Fondamentaux du Développement Web"
    existing = db.query(Formation).filter(Formation.titre == titre_formation).first()
    if existing:
        print(f"\n⚠️  La formation '{titre_formation}' existe déjà (id={existing.id}).")
        print("   Supprime-la d'abord depuis l'interface formateur si tu veux la recréer.")
        print(f"\n📋 Résumé :")
        print(f"   Formateur : formateur@demo.com / password123")
        print(f"   Apprenant : apprenant@demo.com / password123")
        print(f"   Formation : {titre_formation}")
        print(f"   URL : http://localhost:5173/courses/{existing.id}")
        print(f"   Player : http://localhost:5173/courses/{existing.id}/player")
        db.close()
        return

    # ─── 3. Créer la formation ───
    print(f"\n📚 Création de la formation : {titre_formation}")
    formation = Formation(
        id=uuid.uuid4(),
        titre=titre_formation,
        description="Une formation complète pour maîtriser les bases du développement web : HTML, CSS et JavaScript. "
                    "Idéale pour les débutants qui souhaitent construire leurs premières pages web interactives.",
        statut=StatutFormation.PUBLIEE,
        formateur_id=formateur.id,
    )
    db.add(formation)
    db.flush()

    # ─── MODULE 1 : HTML ───
    module1 = Module(id=uuid.uuid4(), titre="Introduction à HTML", ordre=0, formation_id=formation.id)
    db.add(module1)
    db.flush()

    ch1_1 = Chapitre(id=uuid.uuid4(), titre="Les bases du HTML", ordre=0, module_id=module1.id)
    ch1_2 = Chapitre(id=uuid.uuid4(), titre="HTML Sémantique et Formulaires", ordre=1, module_id=module1.id)
    db.add(ch1_1)
    db.add(ch1_2)
    db.flush()

    # Chapitre 1.1 — Cours
    c11_1 = Cours(id=uuid.uuid4(), titre="Structure d'une page HTML", description="Découvre la structure minimale d'un document HTML : doctype, head, body.", ordre=0, chapitre_id=ch1_1.id)
    c11_2 = Cours(id=uuid.uuid4(), titre="Les balises essentielles", description="Apprends les balises les plus utilisées : titres, paragraphes, listes, liens, images.", ordre=1, chapitre_id=ch1_1.id)
    c11_3 = Cours(id=uuid.uuid4(), titre="Les attributs HTML", description="Comprends le rôle des attributs comme class, id, src, href, alt.", ordre=2, chapitre_id=ch1_1.id)
    db.add_all([c11_1, c11_2, c11_3])
    db.flush()

    create_ressource_lien(db, c11_1.id, "MDN — Structure du document", "https://developer.mozilla.org/fr/docs/Learn/HTML/Introduction_to_HTML/Getting_started")
    create_ressource_lien(db, c11_1.id, "W3Schools — HTML Basics", "https://www.w3schools.com/html/html_basic.asp")
    create_ressource_lien(db, c11_2.id, "MDN — HTML Elements", "https://developer.mozilla.org/fr/docs/Web/HTML/Element")
    create_ressource_lien(db, c11_3.id, "MDN — Attributs HTML", "https://developer.mozilla.org/fr/docs/Web/HTML/Attributes")

    # Chapitre 1.2 — Cours
    c12_1 = Cours(id=uuid.uuid4(), titre="Balises sémantiques", description="Header, nav, main, section, article, aside, footer — pourquoi et comment les utiliser.", ordre=0, chapitre_id=ch1_2.id)
    c12_2 = Cours(id=uuid.uuid4(), titre="Créer un formulaire", description="Inputs, labels, boutons, validation HTML5 et envoi de données.", ordre=1, chapitre_id=ch1_2.id)
    c12_3 = Cours(id=uuid.uuid4(), titre="Tableaux HTML", description="Structurer des données tabulaires avec table, thead, tbody, tr, td.", ordre=2, chapitre_id=ch1_2.id)
    db.add_all([c12_1, c12_2, c12_3])
    db.flush()

    create_ressource_lien(db, c12_1.id, "MDN — Sémantique HTML", "https://developer.mozilla.org/fr/docs/Glossary/Semantics")
    create_ressource_lien(db, c12_1.id, "Video : HTML5 Semantic Tags", "https://www.youtube.com/watch?v=bOUhq46fd5g", TypeRessource.VIDEO)
    create_ressource_lien(db, c12_2.id, "MDN — Formulaires", "https://developer.mozilla.org/fr/docs/Learn/Forms")
    create_ressource_lien(db, c12_3.id, "MDN — Tableaux", "https://developer.mozilla.org/fr/docs/Learn/HTML/Tables")

    # ─── MODULE 2 : CSS ───
    module2 = Module(id=uuid.uuid4(), titre="CSS — Mise en forme et Layout", ordre=1, formation_id=formation.id)
    db.add(module2)
    db.flush()

    ch2_1 = Chapitre(id=uuid.uuid4(), titre="Sélecteurs et propriétés", ordre=0, module_id=module2.id)
    ch2_2 = Chapitre(id=uuid.uuid4(), titre="Flexbox et Grid", ordre=1, module_id=module2.id)
    ch2_3 = Chapitre(id=uuid.uuid4(), titre="Responsive Design", ordre=2, module_id=module2.id)
    db.add_all([ch2_1, ch2_2, ch2_3])
    db.flush()

    # Chapitre 2.1
    c21_1 = Cours(id=uuid.uuid4(), titre="Sélecteurs CSS", description="Sélecteurs de type, classe, ID, attribut, pseudo-classes, combinateurs.", ordre=0, chapitre_id=ch2_1.id)
    c21_2 = Cours(id=uuid.uuid4(), titre="Le modèle de boîte", description="Margin, padding, border, box-sizing — comment les éléments occupent l'espace.", ordre=1, chapitre_id=ch2_1.id)
    c21_3 = Cours(id=uuid.uuid4(), titre="Typographie et couleurs", description="Polices, tailles, espacement, couleurs hex/rgb/hsl, dégradés.", ordre=2, chapitre_id=ch2_1.id)
    db.add_all([c21_1, c21_2, c21_3])
    db.flush()

    create_ressource_lien(db, c21_1.id, "CSS Diner — Apprendre les sélecteurs", "https://flukeout.github.io/")
    create_ressource_lien(db, c21_2.id, "MDN — Box Model", "https://developer.mozilla.org/fr/docs/Web/CSS/CSS_box_model")
    create_ressource_lien(db, c21_3.id, "Google Fonts", "https://fonts.google.com/")
    create_ressource_lien(db, c21_3.id, "Coolors — Palette Generator", "https://coolors.co/")

    # Chapitre 2.2
    c22_1 = Cours(id=uuid.uuid4(), titre="Flexbox — Guide complet", description="Display flex, direction, wrap, justify-content, align-items, gap.", ordre=0, chapitre_id=ch2_2.id)
    c22_2 = Cours(id=uuid.uuid4(), titre="CSS Grid — Guide complet", description="Grid template, areas, fr units, gap, auto-fit vs auto-fill.", ordre=1, chapitre_id=ch2_2.id)
    db.add_all([c22_1, c22_2])
    db.flush()

    create_ressource_lien(db, c22_1.id, "Flexbox Froggy — Jeu interactif", "https://flexboxfroggy.com/#fr")
    create_ressource_lien(db, c22_1.id, "Video : Flexbox en 15 min", "https://www.youtube.com/watch?v=Y8zMYaD1bz0", TypeRessource.VIDEO)
    create_ressource_lien(db, c22_2.id, "Grid Garden — Jeu interactif", "https://cssgridgarden.com/#fr")
    create_ressource_lien(db, c22_2.id, "Video : CSS Grid Crash Course", "https://www.youtube.com/watch?v=0xMQfnTU6oo", TypeRessource.VIDEO)

    # Chapitre 2.3
    c23_1 = Cours(id=uuid.uuid4(), titre="Media Queries", description="Breakpoints, mobile-first, responsive typography, images fluides.", ordre=0, chapitre_id=ch2_3.id)
    c23_2 = Cours(id=uuid.uuid4(), titre="Unités relatives (rem, em, %, vw, vh)", description="Pourquoi et comment utiliser les unités relatives pour un design adaptable.", ordre=1, chapitre_id=ch2_3.id)
    db.add_all([c23_1, c23_2])
    db.flush()

    create_ressource_lien(db, c23_1.id, "MDN — Media Queries", "https://developer.mozilla.org/fr/docs/Web/CSS/CSS_media_queries")
    create_ressource_lien(db, c23_2.id, "Guide des unités CSS", "https://www.w3schools.com/cssref/css_units.php")

    # ─── MODULE 3 : JavaScript ───
    module3 = Module(id=uuid.uuid4(), titre="JavaScript — Les Fondamentaux", ordre=2, formation_id=formation.id)
    db.add(module3)
    db.flush()

    ch3_1 = Chapitre(id=uuid.uuid4(), titre="Syntaxe et variables", ordre=0, module_id=module3.id)
    ch3_2 = Chapitre(id=uuid.uuid4(), titre="Fonctions et événements", ordre=1, module_id=module3.id)
    ch3_3 = Chapitre(id=uuid.uuid4(), titre="Manipulation du DOM", ordre=2, module_id=module3.id)
    db.add_all([ch3_1, ch3_2, ch3_3])
    db.flush()

    # Chapitre 3.1
    c31_1 = Cours(id=uuid.uuid4(), titre="Variables et types", description="let, const, var, types primitifs, typeof, conversion de types.", ordre=0, chapitre_id=ch3_1.id)
    c31_2 = Cours(id=uuid.uuid4(), titre="Opérateurs et conditions", description="Opérateurs arithmétiques, logiques, comparaison, if/else, switch, ternaire.", ordre=1, chapitre_id=ch3_1.id)
    c31_3 = Cours(id=uuid.uuid4(), titre="Boucles et tableaux", description="for, while, forEach, map, filter, reduce, manipuler les tableaux.", ordre=2, chapitre_id=ch3_1.id)
    db.add_all([c31_1, c31_2, c31_3])
    db.flush()

    create_ressource_lien(db, c31_1.id, "MDN — Variables", "https://developer.mozilla.org/fr/docs/Learn/JavaScript/First_steps/Variables")
    create_ressource_lien(db, c31_2.id, "MDN — Conditions", "https://developer.mozilla.org/fr/docs/Learn/JavaScript/Building_blocks/conditionals")
    create_ressource_lien(db, c31_3.id, "MDN — Array methods", "https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Array")

    # Chapitre 3.2
    c32_1 = Cours(id=uuid.uuid4(), titre="Fonctions (déclarations, expressions, fléchées)", description="Déclarer une fonction, paramètres, return, hoisting, arrow functions.", ordre=0, chapitre_id=ch3_2.id)
    c32_2 = Cours(id=uuid.uuid4(), titre="Événements du DOM", description="addEventListener, clics, soumission formulaire, événements clavier.", ordre=1, chapitre_id=ch3_2.id)
    c32_3 = Cours(id=uuid.uuid4(), titre="Portée des variables (scope) et closure", description="Global scope, function scope, block scope, closures simples.", ordre=2, chapitre_id=ch3_2.id)
    db.add_all([c32_1, c32_2, c32_3])
    db.flush()

    create_ressource_lien(db, c32_1.id, "MDN — Fonctions", "https://developer.mozilla.org/fr/docs/Web/JavaScript/Guide/Functions")
    create_ressource_lien(db, c32_2.id, "Video : Events in JS", "https://www.youtube.com/watch?v=XF1_MlZ5l6M", TypeRessource.VIDEO)
    create_ressource_lien(db, c32_3.id, "MDN — Closures", "https://developer.mozilla.org/fr/docs/Web/JavaScript/Closures")

    # Chapitre 3.3
    c33_1 = Cours(id=uuid.uuid4(), titre="Sélectionner et modifier le DOM", description="querySelector, textContent, innerHTML, classList, style.", ordre=0, chapitre_id=ch3_3.id)
    c33_2 = Cours(id=uuid.uuid4(), titre="Créer et supprimer des éléments", description="createElement, appendChild, removeChild, template strings.", ordre=1, chapitre_id=ch3_3.id)
    db.add_all([c33_1, c33_2])
    db.flush()

    create_ressource_lien(db, c33_1.id, "MDN — DOM Manipulation", "https://developer.mozilla.org/fr/docs/Learn/JavaScript/Client-side_web_APIs/Manipulating_documents")
    create_ressource_lien(db, c33_1.id, "Video : DOM Crash Course", "https://www.youtube.com/watch?v=0ik6X4DJKCc", TypeRessource.VIDEO)
    create_ressource_lien(db, c33_2.id, "MDN — createElement", "https://developer.mozilla.org/fr/docs/Web/API/Document/createElement")

    # ─── 5. Inscrire l'apprenant ───
    inscrit = db.query(Inscription).filter(
        Inscription.formation_id == formation.id,
        Inscription.user_id == apprenant.id,
    ).first()
    if not inscrit:
        inscrit = Inscription(
            id=uuid.uuid4(),
            formation_id=formation.id,
            user_id=apprenant.id,
        )
        db.add(inscrit)

    db.commit()

    print(f"\n✅ Formation créée avec succès !")
    print(f"\n📋 Récapitulatif :")
    print(f"   Formation  : {titre_formation}")
    print(f"   Statut     : Publiée")
    print(f"   Modules    : 3")
    print(f"   Chapitres  : 8")
    print(f"   Cours      : 16")
    print(f"   Ressources : 24 liens")

    print(f"\n🔑 Identifiants de connexion :")
    print(f"   Formateur : formateur@demo.com / password123")
    print(f"   Apprenant : apprenant@demo.com / password123")

    print(f"\n🔗 URLs à ouvrir dans le navigateur :")
    print(f"   Connexion  : http://localhost:5173/login")
    print(f"   Détail     : http://localhost:5173/courses/{formation.id}")
    print(f"   Player     : http://localhost:5173/courses/{formation.id}/player")

    db.close()


if __name__ == "__main__":
    run()

