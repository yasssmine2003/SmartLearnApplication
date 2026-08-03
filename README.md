# 🎓 SmartLearn Kids — by CNIPE

> **Une plateforme éducative (LMS) pour apprendre la programmation, l'IA et la robotique.**

SmartLearn Kids accompagne les enfants dans la découverte de la programmation, de l'intelligence
artificielle et de la robotique grâce à des parcours structurés, des activités pratiques, un suivi
pédagogique complet et un **tuteur IA intelligent nommé « Nova »** disponible 24h/24.

---

## ✨ Fonctionnalités

### 👨‍🎓 Pour les apprenants
- 🔐 **Inscription & connexion** sécurisées (JWT).
- 📚 **Catalogue de formations** organisé en arborescence : *Formation → Module → Chapitre → Cours*.
- 🎯 **Activités variées** : quiz, exercices, projets et examens.
- 📈 **Suivi de progression** en temps réel (cours terminés, pourcentage de progression).
- 📄 **Ressources pédagogiques** : PDF, vidéos, images, documents et liens externes.
- 🏆 **Certificats** de réussite avec un **code de vérification unique**.
- 🤖 **Tuteur IA « Nova »** :
  - Chat basé sur le contenu réel des cours (RAG).
  - Génération de quiz automatiques.
  - Résumé automatique de documents.
  - Extraction et analyse de PDF.
  - Sessions de conversation avec historique.

### 🧑‍🏫 Pour les formateurs
- 🛠️ Création et gestion de **formations**, **modules**, **chapitres** et **cours**.
- 📤 **Upload de ressources** (PDF, vidéos, images, documents…).
- 📝 Création d'**activités** et d'**évaluations**.
- 🧑‍🎓 Suivi des **apprenants** et de leurs **soumissions**.
- 💬 **Messagerie** avec les apprenants (texte, fichiers, images).
- 🤖 Activation du **tuteur IA** pour une formation (ingestion des PDF).

### 👨‍💼 Pour les administrateurs & responsables
- 🏢 Gestion des **agences** et des **utilisateurs**.
- 👥 Gestion des **rôles** et **permissions**.
- 📊 **Tableaux de bord** complets et personnalisés par rôle.

### 🏗️ Multi-tenant
- Gestion des **agences** (nom, ville, adresse, téléphone) reliées aux utilisateurs.

---

## 🧱 Stack technique

### Backend (`backend/`)
| Technologie | Rôle |
|-------------|------|
| [FastAPI](https://fastapi.tiangolo.com/) | Framework API REST |
| [SQLAlchemy 2.0](https://www.sqlalchemy.org/) | ORM |
| [Alembic](https://alembic.sqlalchemy.org/) | Migrations de base de données |
| [PostgreSQL](https://www.postgresql.org/) | Base de données (via `psycopg2`) |
| [Pydantic](https://docs.pydantic.dev/) | Validation et schémas |
| [python-jose](https://python-jose.readthedocs.io/) + [Passlib](https://passlib.readthedocs.io/) | Authentification JWT & hachage de mots de passe |
| [LangChain](https://www.langchain.com/) | Pipeline RAG (embeddings, vectorstore, LLM) |
| [FAISS](https://github.com/facebookresearch/faiss) | Index vectoriel pour la recherche sémantique |
| [Ollama](https://ollama.com/) | Embeddings (`nomic-embed-text`) |
| [Groq](https://groq.com/) | LLM (`llama-3.3-70b-versatile`) — tuteur IA |

### Frontend (`frontend/`)
| Technologie | Rôle |
|-------------|------|
| [React 19](https://react.dev/) | Bibliothèque UI |
| [Vite](https://vitejs.dev/) | Build tool / dev server |
| [Tailwind CSS 4](https://tailwindcss.com/) | Styles / design system |
| [React Router 7](https://reactrouter.com/) | Routage |
| [TanStack Query](https://tanstack.com/query) | Gestion d'état serveur & cache |
| [Zustand](https://zustand-demo.pmnd.rs/) | État global |
| [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) | Formulaires & validation |
| [Recharts](https://recharts.org/) | Graphiques |
| [Framer Motion](https://www.framer.com/motion/) | Animations |
| [Swiper](https://swiperjs.com/) | Carrousels |
| [Lucide React](https://lucide.dev/) | Icônes |

---

## 🗂️ Architecture du projet

```
SmartKids/
├── backend/                  # API FastAPI
│   ├── alembic/              # Migrations Alembic
│   │   └── versions/         # Fichiers de migration
│   ├── app/
│   │   ├── api/v1/           # Routes API (auth, users, agences, formations…)
│   │   ├── core/             # Config, sécurité, JWT, stockage, RAG
│   │   ├── database/         # Connexion & base SQLAlchemy
│   │   ├── models/           # Modèles SQLAlchemy (User, Formation, Activite…)
│   │   ├── repositories/     # Couche d'accès aux données
│   │   ├── schemas/          # Schémas Pydantic
│   │   └── services/         # Logique métier (auth, RAG, formation…)
│   ├── storage/              # Fichiers uploadés (PDF, images…) & index FAISS
│   ├── alembic.ini
│   ├── requirements.txt
│   └── seed_example.py       # Script de données de démonstration
│
└── frontend/                 # Application React (Vite)
    ├── public/
    └── src/
        ├── assets/
        ├── components/       # Composants réutilisables (UI, dashboards…)
        ├── hooks/            # Hooks React Query personnalisés
        ├── layouts/          # Layouts (AppLayout…)
        ├── pages/            # Pages (Welcome, Login, Dashboard, AITutor…)
        ├── services/         # Clients API (axios)
        ├── store/            # Stores Zustand
        └── utils/
```

---

## 👥 Rôles & permissions

| Rôle | Description |
|------|-------------|
| **admin** | Accès complet : gestion des agences, utilisateurs, formations, supervision. |
| **responsable** | Gestion des agences et des utilisateurs. |
| **formateur** | Création de formations, activités, évaluations, suivi des apprenants. |
| **apprenant** | Accès aux formations, activités, tuteur IA et certificats. |

---

## 🚀 Installation

### 1. Prérequis
- **Python 3.12+**
- **Node.js 18+** (avec npm)
- **PostgreSQL** (base de données)
- **Ollama** (pour les embeddings du tuteur IA) — optionnel si IA désactivée
- **Clé API Groq** (pour le LLM du tuteur IA) — optionnel

### 2. Backend

```bash
cd backend

# Créer un environnement virtuel
python -m venv venv

# Activer l'environnement (Windows)
venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt

# Créer le fichier de configuration
# (créez un fichier `.env` à partir du modèle ci-dessous)
```

### 3. Frontend

```bash
cd frontend

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

---

## ⚙️ Configuration (variables d'environnement)

Créez un fichier `.env` à la racine du dossier `backend/` :

```env
# Application
APP_NAME=CNIPE LMS
ENVIRONMENT=development
DEBUG=true

# Base de données
DATABASE_URL=postgresql+psycopg2://user:password@localhost:5432/smartkids

# Sécurité JWT
SECRET_KEY=changez-moi-par-une-cle-secrete
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# CORS (URL du frontend)
FRONTEND_URL=http://localhost:5173

# === Tuteur IA (Groq) — optionnel ===
GROQ_API_KEY=votre-cle-groq
```

> **Note IA** : pour activer le tuteur IA, il faut aussi installer et lancer **Ollama**
> localement avec le modèle d'embeddings `nomic-embed-text` :
> ```bash
> ollama pull nomic-embed-text
> ollama serve
> ```

---

## 🗄️ Migrations de base de données

```bash
cd backend

# Appliquer les migrations
alembic upgrade head

# (Optionnel) Créer une nouvelle migration après modification d'un modèle
alembic revision --autogenerate -m "description"
alembic upgrade head
```

---

## 🧪 Données de démonstration

Un script de seed crée une formation exemple complète (3 modules, 8 chapitres, 16 cours,
24 ressources) avec un formateur et un apprenant de test.

```bash
cd backend
python seed_example.py
```

**Identifiants de connexion :**
| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Formateur | `formateur@demo.com` | `password123` |
| Apprenant | `apprenant@demo.com` | `password123` |

---

## 🏃 Lancer le projet

Une fois le backend et le frontend installés et configurés :

```bash
# Terminal 1 — Backend (depuis le dossier backend/)
uvicorn app.main:app --reload

# Terminal 2 — Frontend (depuis le dossier frontend/)
npm run dev
```

- **Frontend** : [http://localhost:5173](http://localhost:5173)
- **API** : [http://localhost:8000](http://localhost:8000)
- **Documentation API (Swagger)** : [http://localhost:8000/docs](http://localhost:8000/docs)
- **Health check** : [http://localhost:8000/health](http://localhost:8000/health)

---

## 🔌 Endpoints API principaux

Tous les endpoints sont préfixés par `/api/v1`.

### Authentification
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/auth/register` | Créer un compte |
| POST | `/auth/login` | Connexion (access + refresh token) |
| POST | `/auth/refresh` | Rafraîchir le token d'accès |
| GET | `/auth/me` | Profil de l'utilisateur connecté |
| PATCH | `/auth/me` | Mettre à jour son profil |
| PATCH | `/auth/me/password` | Changer son mot de passe |
| DELETE | `/auth/me` | Supprimer son compte |

### Tuteur IA
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/tuteur-ia/formations/{id}/activer` | Activer le tuteur IA d'une formation (ingestion PDF) |
| GET | `/tuteur-ia/formations/{id}/statut` | Statut du tuteur IA |
| POST | `/tuteur-ia/formations/{id}/chat` | Poser une question (RAG) |
| GET | `/tuteur-ia/cours/{id}/resume` | Résumer un cours |
| POST | `/tuteur-ia/cours/{id}/generer-quiz` | Générer un quiz |
| POST | `/tuteur-ia/extraire-pdf` | Extraire le texte d'un PDF |
| POST | `/tuteur-ia/chat-libre` | Chat libre |
| POST | `/tuteur-ia/resumer-texte` | Résumer un texte |
| POST | `/tuteur-ia/generer-quiz-texte` | Générer un quiz depuis un texte |
| POST | `/tuteur-ia/corriger-quiz` | Corriger un quiz |
| POST | `/tuteur-ia/sessions` | Créer une session de chat |
| GET | `/tuteur-ia/sessions` | Lister les sessions |
| POST | `/tuteur-ia/sessions/{id}/message` | Envoyer un message avec historique |
| GET | `/tuteur-ia/quiz-results` | Historique des quiz complétés |

Autres modules accessibles via `/api/v1` : `users`, `agences`, `formations`, `progression`,
`activites`, `certificats`, `evaluations`, `dashboard`, `ressources`, `conversations`,
`notifications`.

---

## 📁 Structure du code backend

- **`app/api/v1/`** — Routers FastAPI (organisation par domaine).
- **`app/models/`** — Modèles SQLAlchemy :
  - `User`, `Agence`, `Formation`, `Module`, `Chapitre`, `Cours`, `Ressource`
  - `Activite`, `Question`, `Soumission`, `Evaluation`, `EvaluationQuestion`, `EvaluationSoumission`
  - `Inscription`, `CoursProgression`, `Certificat`
  - `Conversation`, `Message`, `Notification`, `ChatIASession`, `ChatIAMessage`, `QuizIAResultat`
- **`app/services/`** — Logique métier, dont `rag_service.py` (tuteur IA) et `ingestion_service.py`.
- **`app/repositories/`** — Couche d'accès aux données (séparation des préoccupations).
- **`app/schemas/`** — Schémas Pydantic pour la validation et la sérialisation.

---

## 📜 Licence

Ce projet est développé dans le cadre du **CNIPE**. Tous droits réservés.

---

Projet réalisé avec ❤️ pour l'éducation des enfants.
