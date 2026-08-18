# 🎯 Système de Recommandation Hybride — SmartLearn Kids

## 1. Introduction & Objectif
Le système de recommandation de **SmartLearn Kids** a pour vocation de guider chaque enfant dans son apprentissage des sciences informatiques et du numérique (*Scratch, Python, Algorithmes, Robotique, IA, Cybersécurité*). 

Il propose automatiquement à l'apprenant les formations les plus adaptées à son **niveau réel**, ses **intérêts avérés** et son **historique de progression**, tout en gérant intelligemment les nouveaux inscrits (*Cold Start*) et les prérequis pédagogiques.

---

## 2. Architecture Globale

- **Backend (FastAPI & SQLAlchemy)** : Service d'inférence en temps réel (`RecommendationService`), vectoriseur TF-IDF scikit-learn, et endpoint sécurisé `GET /api/v1/recommandations/`.
- **Frontend (React 19, Tailwind CSS & Framer Motion)** : 
  - Carrousel interactif **"🎯 Recommandé pour toi"** dans la page `/courses`.
  - Barre de filtres interactifs par **Catégories** avec badges de comptage.
  - Dashboard apprenant allégé et orienté action.
- **Base de Données** : Tables `formations`, `modules`, `chapitres`, `cours`, `inscriptions`, `activites`, `soumissions`.

---

## 3. Algorithme Hybride Multi-Critères (V2)

L'algorithme calcule un score composite normalisé entre **0.0 et 1.0** (affiché en pourcentage de match, ex: `85% match`) basé sur **4 dimensions pondérées** :

### A. Les 4 Dimensions du Calcul

1. **Similarité Textuelle & Contenu (Poids : 20%)** :
   - Modèle **TF-IDF** entraîné sur le titre et la description de toutes les formations.
   - Vecteur de profil apprenant calculé par moyenne pondérée des vecteurs des cours suivis (avec un poids d'engagement proportionnel au taux de complétion).
   - Calcul de la **similarité cosinus** entre le profil et les cours candidats.

2. **Profil d'Intérêt par Catégorie (Poids : 30%)** :
   - Analyse des scores moyens obtenus aux **quiz** par domaine (*Scratch*, *Python*, *Algo*, *Robotique*, *IA*, *Cyber*).
   - Une catégorie maîtrisée (ex: 85% de moyenne) génère un score d'affinité élevé ($0.85$). Valeur par défaut neutre : $0.50$.

3. **Adéquation du Niveau (Poids : 25%)** :
   - Déduction automatique du niveau global de l'apprenant selon sa moyenne générale aux quiz :
     - $< 50\%$ $\rightarrow$ **Débutant**
     - $50\% - 79\%$ $\rightarrow$ **Intermédiaire**
     - $\ge 80\%$ $\rightarrow$ **Avancé**
   - Score : $1.0$ si la formation correspond exactement au niveau de l'enfant, $0.6$ sinon.

4. **Popularité Globale (Poids : 10%)** :
   - Ratio d'inscriptions sur la formation par rapport à la plus populaire du catalogue.

5. **Facteur de Base (Poids : 15%)** :
   - Assure une base positive stable pour encourager la découverte.

### B. Formule de Calcul

$$\text{Score} = 0.30 \cdot \text{Interêt} + 0.25 \cdot \text{Compatibilité Niveau} + 0.20 \cdot \text{Similarité Contenu} + 0.15 \cdot 1.0 + 0.10 \cdot \text{Popularité}$$

### C. Règles Métier & Filtres
- **Exclusion automatique** : Un cours déjà inscrit/suivi n'est jamais re-recommandé.
- **Respect strict des prérequis** : Un cours avancé exigeant un cours préalable n'est recommandé que si le prérequis est validé.
- **Cold Start** : Pour un nouvel utilisateur sans historique, le système se rabat intelligemment sur les formations débutantes les plus populaires.

---

## 4. IA Explicable (XAI) — Raisons Générées

Chaque recommandation est motivée par une raison claire et bienveillante pour l'enfant :

| Cas Algorithmique | Raison Affichée |
| :--- | :--- |
| Similarité de contenu $\ge 0.30$ | *"Le contenu ressemble aux formations que tu as déjà suivies et aimées."* |
| Score d'intérêt $\ge 0.75$ | *"Tu excelles en {catégorie} — cette formation va plus loin !"* |
| Compatibilité de niveau $= 1.0$ | *"Formation adaptée à ton niveau actuel."* |
| Découverte / Fallback | *"Formation recommandée pour découvrir de nouvelles compétences."* |

---

## 5. Expérience Utilisateur Frontend

1. **Page Cours (`/courses`)** :
   - Carrousel horizontal fluide avec *scroll snap* et animations d'entrée *Framer Motion*.
   - Badge circulaire violet avec pourcentage de match (ex: `73% match`).
   - Icône et bordure thématique selon la catégorie (🎨 Scratch, 🐍 Python, 🧩 Algo, 🤖 Robotique, 🔐 Cyber, 🧠 IA).
   - Tag de niveau (`🟢 Débutant`, `🟡 Intermédiaire`, `🔴 Avancé`).
   - Skeletons loaders en cas de chargement asynchrone.
2. **Filtres par Catégories** :
   - Barre de boutons (Pills) avec compteurs dynamiques en temps réel.
3. **Dashboard Apprenant** :
   - Allégé et centré sur les cours en cours, badges, et accès direct au catalogue recommandé.

---

## 6. Profils de Test Validés

- 👦 **Lucas** (`apprenant1@test.com` / `password123`) : Recommandation n°1 $\rightarrow$ **Scratch Avancé** (73% match).
- 👧 **Amina** (`apprenant2@test.com` / `password123`) : Recommandation n°1 $\rightarrow$ **IA & Machine Learning** (59% match).
- 🆕 **Youssef** (`apprenant3@test.com` / `password123`) : Recommandations $\rightarrow$ **Scratch & Python Débutants** (65% match).
