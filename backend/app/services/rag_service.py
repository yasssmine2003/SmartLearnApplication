# =============================================================================
# SERVICE RAG
# =============================================================================
import json
import re
from io import BytesIO
from uuid import UUID

import pypdf
from fastapi import HTTPException, UploadFile, status
from langchain_community.document_loaders import PyPDFLoader
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import ChatPromptTemplate
from langchain_ollama import OllamaEmbeddings
from langchain_groq import ChatGroq
from app.models.quiz_ia import QuizIAResultat
from app.repositories.quiz_ia_repository import QuizIARepository

from app.core.rag_config import (
    EMBEDDING_MODEL,
    LLM_MODEL,
    OLLAMA_BASE_URL,
    GROQ_API_KEY,
)
from app.models.formation import TypeRessource
from app.models.progression import Inscription
from app.models.user import User, UserRole
from app.repositories.formation_repository import FormationRepository
from app.services.ingestion_service import IngestionService
from app.models.chat_ia import RoleMessageIA
from app.repositories.chat_ia_repository import ChatIARepository

from .prompts import RAGPrompts


class RAGService:
    def __init__(self, db, storage):
        self.db = db
        self.storage = storage
        self.ingestion_service = IngestionService(db, storage)
        self.chat_repository = ChatIARepository(db)
        self.quiz_ia_repository = QuizIARepository(db)
        self.prompts = RAGPrompts()

        # Embeddings restent sur Ollama
        self.embeddings = OllamaEmbeddings(
            model=EMBEDDING_MODEL,
            base_url=OLLAMA_BASE_URL,
        )

        # LLM passe sur Groq
        self.llm = ChatGroq(
            model=LLM_MODEL,
            api_key=GROQ_API_KEY,
            temperature=0.3,
        )

    # -------------------------------------------------------------------------
    # Méthodes de formatage
    # -------------------------------------------------------------------------

    def _formater_resume(self, texte: str) -> str:
        """
        Force un formatage aéré et lisible pour les résumés.
        Transforme un texte collé en liste bien espacée.
        """
        texte = texte.strip()

        # Découpe sur les numéros (1. 2. 3. ...)
        parties = re.split(r'(?=\d+\.\s)', texte)

        if len(parties) <= 1:
            # Fallback : découpe sur les phrases
            phrases = re.split(r'(?<=[.!?])\s+', texte)
            lignes = []
            for i, p in enumerate(phrases, 1):
                p = p.strip()
                if p:
                    lignes.append(f"{i}. {p}")
            return "\n\n".join(lignes)

        resultat = []
        for partie in parties:
            partie = partie.strip()
            if not partie:
                continue
            resultat.append(partie)

        return "\n\n".join(resultat)

    def _formater_reponse_chat(self, texte: str) -> str:
        """
        Améliore le formatage des réponses de chat.
        Ajoute des sauts de ligne autour des listes numérotées et à puces.
        """
        if not texte:
            return texte

        # Ajoute des sauts de ligne avant les numéros (1. 2. 3.)
        texte = re.sub(r'(?<!\n)(\d+\.\s)', r'\n\n\1', texte)

        # Ajoute des sauts de ligne avant les puces (• ou -)
        texte = re.sub(r'(?<!\n)([•\-]\s)', r'\n\n\1', texte)

        # Nettoie les sauts de ligne excessifs
        texte = re.sub(r'\n{3,}', '\n\n', texte)

        return texte.strip()

    # -------------------------------------------------------------------------
    # Méthodes principales
    # -------------------------------------------------------------------------

    def ask(self, formation_id: UUID, question: str, current_user: User) -> dict:
        if current_user.role == UserRole.APPRENANT:
            inscription = (
                self.db.query(Inscription)
                .filter(
                    Inscription.user_id == current_user.id,
                    Inscription.formation_id == formation_id,
                )
                .first()
            )
            if not inscription:
                raise HTTPException(
                    status.HTTP_403_FORBIDDEN,
                    "Tu dois être inscrit à cette formation.",
                )

        if not self.ingestion_service.is_ready(formation_id):
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "Le tuteur IA n'est pas encore activé pour cette formation.",
            )

        index_path = self.ingestion_service._get_index_path(formation_id)
        vectorstore = FAISS.load_local(
            str(index_path),
            self.embeddings,
            allow_dangerous_deserialization=True,
        )

        relevant_chunks = vectorstore.similarity_search(question, k=4)
        context = "\n\n".join(
            f"[{c.metadata.get('cours_titre', '')} — {c.metadata.get('source_titre', '')}]\n{c.page_content}"
            for c in relevant_chunks
        )

        prompt = ChatPromptTemplate.from_template(self.prompts.SYSTEM_PROMPT)
        chain = prompt | self.llm
        response = chain.invoke({"context": context, "question": question})

        sources = list({c.metadata.get("source_titre", "") for c in relevant_chunks})

        # Formatage forcé
        reponse_formatee = self._formater_reponse_chat(response.content)

        return {"reponse": reponse_formatee, "sources": sources}

    def resume_cours(self, cours_id, current_user) -> dict:
        cours = FormationRepository(self.db).get_cours(cours_id)
        if not cours:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Cours introuvable.")

        formation = cours.chapitre.module.formation
        if current_user.role == UserRole.APPRENANT:
            inscription = (
                self.db.query(Inscription)
                .filter(
                    Inscription.user_id == current_user.id,
                    Inscription.formation_id == formation.id,
                )
                .first()
            )
            if not inscription:
                raise HTTPException(
                    status.HTTP_403_FORBIDDEN,
                    "Tu dois être inscrit à cette formation.",
                )
        elif current_user.role != UserRole.ADMIN and formation.formateur_id != current_user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Accès refusé.")

        textes = []
        for ressource in cours.ressources:
            if ressource.type == TypeRessource.PDF and ressource.chemin_stockage:
                full_path = self.ingestion_service.storage.get_absolute_path(
                    ressource.chemin_stockage
                )
                if full_path.exists():
                    pages = PyPDFLoader(str(full_path)).load()
                    textes.extend(p.page_content for p in pages)

        if not textes:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "Aucun PDF trouvé pour ce cours.",
            )

        contenu = "\n\n".join(textes)[:8000]

        prompt = ChatPromptTemplate.from_template(self.prompts.RESUME_PROMPT)
        chain = prompt | self.llm
        response = chain.invoke({"contenu": contenu})

        # Formatage forcé (le plus important)
        resume_formate = self._formater_resume(response.content)

        return {"resume": resume_formate}

    def generate_quiz(self, cours_id, nb_questions: int, current_user) -> list[dict]:
        cours = FormationRepository(self.db).get_cours(cours_id)
        if not cours:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Cours introuvable.")

        formation = cours.chapitre.module.formation
        if current_user.role != UserRole.ADMIN and formation.formateur_id != current_user.id:
            raise HTTPException(
                status.HTTP_403_FORBIDDEN,
                "Seul le formateur propriétaire peut générer un quiz.",
            )

        textes = []
        for ressource in cours.ressources:
            if ressource.type == TypeRessource.PDF and ressource.chemin_stockage:
                full_path = self.ingestion_service.storage.get_absolute_path(
                    ressource.chemin_stockage
                )
                if full_path.exists():
                    pages = PyPDFLoader(str(full_path)).load()
                    textes.extend(p.page_content for p in pages)

        if not textes:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "Aucun PDF trouvé pour ce cours.",
            )

        contenu = "\n\n".join(textes)[:6000]
        nb_questions = max(1, min(nb_questions, 10))

        prompt = ChatPromptTemplate.from_template(self.prompts.QUIZ_PROMPT)
        chain = prompt | self.llm
        response = chain.invoke({"contenu": contenu, "nb_questions": nb_questions})

        return self._parse_quiz_response(response.content, nb_questions)

    # -------------------------------------------------------------------------
    # Méthodes utilitaires
    # -------------------------------------------------------------------------

    def extraire_texte_pdf(self, file: UploadFile) -> str:
        contenu = file.file.read()
        if len(contenu) == 0:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Le fichier PDF est vide.")

        try:
            reader = pypdf.PdfReader(BytesIO(contenu))
            texte = "\n\n".join(
                page.extract_text() or "" for page in reader.pages
            ).strip()
            if not texte:
                raise HTTPException(
                    status.HTTP_400_BAD_REQUEST,
                    "Impossible d'extraire du texte de ce PDF.",
                )
            return texte[:15000]
        except Exception as e:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                f"Erreur lecture PDF : {str(e)}",
            )

    def chat_libre(self, question: str, contexte: str | None = None) -> dict:
        if contexte:
            contexte_instruction = (
                f"Base ta réponse sur ce contexte si pertinent :\n{contexte[:6000]}"
            )
        else:
            contexte_instruction = (
                "Réponds avec tes connaissances générales, de façon simple et sûre pour un enfant."
            )

        prompt = ChatPromptTemplate.from_template(self.prompts.CHAT_LIBRE_PROMPT)
        chain = prompt | self.llm
        response = chain.invoke(
            {"contexte_instruction": contexte_instruction, "question": question}
        )

        # Formatage forcé
        reponse_formatee = self._formater_reponse_chat(response.content)

        return {"reponse": reponse_formatee}

    def resumer_texte(self, texte: str) -> dict:
        prompt = ChatPromptTemplate.from_template(self.prompts.RESUME_TEXTE_PROMPT)
        chain = prompt | self.llm
        response = chain.invoke({"texte": texte[:8000]})

        # Formatage forcé
        resume_formate = self._formater_resume(response.content)

        return {"resume": resume_formate}

    def generer_quiz_depuis_texte(self, texte: str, nb_questions: int) -> list[dict]:
        nb_questions = max(1, min(nb_questions, 10))
        prompt = ChatPromptTemplate.from_template(self.prompts.QUIZ_PROMPT)
        chain = prompt | self.llm
        response = chain.invoke(
            {"contenu": texte[:6000], "nb_questions": nb_questions}
        )
        return self._parse_quiz_response(response.content, nb_questions)

    def _parse_quiz_response(self, raw_response: str, nb_questions: int) -> list[dict]:
        """Parse robustement la réponse du LLM."""
        raw_text = raw_response.strip()

        if raw_text.startswith("```"):
            raw_text = raw_text.split("```")[1].strip()
        if raw_text.lower().startswith("json"):
            raw_text = raw_text[4:].strip()
        raw_text = raw_text.strip("` \n")

        try:
            questions = json.loads(raw_text)
        except json.JSONDecodeError:
            json_match = re.search(r"\[\s*\{.*\}\s*\]", raw_text, re.DOTALL)
            if json_match:
                try:
                    questions = json.loads(json_match.group(0))
                except json.JSONDecodeError:
                    questions = None
            else:
                questions = None

        if not questions or not isinstance(questions, list):
            raise HTTPException(
                status.HTTP_502_BAD_GATEWAY,
                "Nova n'a pas réussi à générer un quiz valide. Réessaie.",
            )

        questions_valides = []
        for q in questions:
            if (
                isinstance(q, dict)
                and isinstance(q.get("texte"), str)
                and isinstance(q.get("choix"), list)
                and isinstance(q.get("reponse_correcte"), (int, float))
                and len(q["choix"]) >= 2
            ):
                q["reponse_correcte"] = int(q["reponse_correcte"])
                if 0 <= q["reponse_correcte"] < len(q["choix"]):
                    questions_valides.append(q)

        if not questions_valides:
            raise HTTPException(
                status.HTTP_502_BAD_GATEWAY,
                "Aucune question valide générée. Réessaie.",
            )

        return questions_valides[:nb_questions]

    # -------------------------------------------------------------------------
    # Correction de quiz
    # -------------------------------------------------------------------------

    def corriger_quiz(
        self, questions: list[dict], reponses_utilisateur: list[int]
    ) -> dict:
        if len(questions) != len(reponses_utilisateur):
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "Nombre de réponses incorrect.",
            )

        score = 0
        corrections = []

        for i, (q, reponse_user) in enumerate(zip(questions, reponses_utilisateur)):
            reponse_correcte = q["reponse_correcte"]
            est_correct = reponse_user == reponse_correcte

            if est_correct:
                score += 1

            corrections.append(
                {
                    "numero": i + 1,
                    "texte": q["texte"],
                    "choix": q["choix"],
                    "reponse_utilisateur": reponse_user,
                    "reponse_correcte": reponse_correcte,
                    "est_correct": est_correct,
                    "explication": q.get("explication", ""),
                }
            )

        pourcentage = round((score / len(questions)) * 100, 1)

        return {
            "score": score,
            "total": len(questions),
            "pourcentage": pourcentage,
            "corrections": corrections,
            "message": self._get_message_encouragement(pourcentage),
        }

    def _get_message_encouragement(self, pourcentage: float) -> str:
        if pourcentage >= 90:
            return "Excellent travail ! Tu es un champion ! 🏆"
        elif pourcentage >= 70:
            return "Très bon résultat ! Continue comme ça ! 👏"
        elif pourcentage >= 50:
            return "Pas mal ! Tu progresses bien. 💪"
        else:
            return "Ne t'inquiète pas, on apprend de ses erreurs ! Réessaie 🚀"

    def _format_historique(self, messages) -> str:
        if not messages:
            return "(Aucun échange précédent — c'est le début de la conversation.)"

        lignes = []
        for m in messages:
            prefixe = "Enfant" if m.role == RoleMessageIA.USER else "Nova"
            lignes.append(f"{prefixe} : {m.contenu}")
        return "\n\n".join(lignes)

    def send_session_message(
        self, session_id, question: str, contexte: str | None, current_user
    ) -> dict:
        """Envoie un message avec historique + contexte RAG si disponible."""
        session = self.chat_repository.get_session(session_id)
        if not session:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Session introuvable.")
        if session.user_id != current_user.id:
            raise HTTPException(
                status.HTTP_403_FORBIDDEN,
                "Cette session ne t'appartient pas.",
            )

        # Récupération de l'historique
        historique_messages = self.chat_repository.get_recent_messages(
            session_id, limit=12
        )
        historique_texte = self._format_historique(historique_messages)

        # Construction du contexte
        contexte_instruction = (
            "Réponds avec tes connaissances générales, de façon simple et sûre pour un enfant."
        )
        sources = []

        if session.formation_id and self.ingestion_service.is_ready(session.formation_id):
            try:
                index_path = self.ingestion_service._get_index_path(
                    session.formation_id
                )
                vectorstore = FAISS.load_local(
                    str(index_path),
                    self.embeddings,
                    allow_dangerous_deserialization=True,
                )
                relevant_chunks = vectorstore.similarity_search(question, k=4)
                contenu_rag = "\n\n".join(c.page_content for c in relevant_chunks)
                contexte_instruction = (
                    f"Base ta réponse sur ce contexte issu des cours si pertinent :\n{contenu_rag[:6000]}"
                )
                sources = list(
                    {c.metadata.get("source_titre", "") for c in relevant_chunks}
                )
            except Exception:
                pass

        elif contexte:
            contexte_instruction = (
                f"Base ta réponse sur ce contexte si pertinent :\n{contexte[:6000]}"
            )

        # Génération de la réponse
        prompt = ChatPromptTemplate.from_template(
            self.prompts.CHAT_AVEC_HISTORIQUE_PROMPT
        )
        chain = prompt | self.llm

        try:
            response = chain.invoke(
                {
                    "contexte_instruction": contexte_instruction,
                    "historique": historique_texte,
                    "question": question,
                }
            )
        except Exception as e:
            raise HTTPException(
                status.HTTP_500_INTERNAL_SERVER_ERROR,
                f"Erreur lors de la génération : {str(e)}",
            )

        # Formatage forcé
        reponse_formatee = self._formater_reponse_chat(response.content)

        # Sauvegarde dans l'historique (on sauvegarde la version formatée)
        self.chat_repository.add_message(session_id, RoleMessageIA.USER, question)
        assistant_message = self.chat_repository.add_message(
            session_id,
            RoleMessageIA.ASSISTANT,
            reponse_formatee,
        )

        # Mise à jour du titre si session vide
        self.chat_repository.set_titre_if_empty(session, question)

        return {
            "reponse": reponse_formatee,
            "sources": sources,
            "message_id": assistant_message.id,
            "historique_longueur": len(historique_messages) + 2,
        }

    # -------------------------------------------------------------------------
    # Historique des quiz
    # -------------------------------------------------------------------------

    def save_quiz_result(self, session_id, data, current_user) -> dict:
        session = self.chat_repository.get_session(session_id)
        if not session:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Session introuvable.")
        if session.user_id != current_user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Cette session ne t'appartient pas.")

        corrections_raw = [
        c.model_dump() if hasattr(c, "model_dump") else dict(c)
        for c in (data.corrections or [])
    ]

        resultat = QuizIAResultat(
        user_id=current_user.id,
        session_id=session_id,
        corrections=corrections_raw,
        score=data.score,
        total=data.total,
        pourcentage=data.pourcentage,
        message=data.message,
    )
        resultat = self.quiz_ia_repository.create(resultat)

    # >>> C'EST ÇA QUI AFFICHE LES Q/R DANS LA DISCUSSION <<<
        lignes = [
        f"📋 Résultat du quiz : {data.score}/{data.total} ({data.pourcentage}%)",
        data.message or "",
        "",
    ]
        for c in corrections_raw:
            num = c.get("numero", "?")
            texte = c.get("texte", f"Question {num}")
            choix = c.get("choix") or []
            idx_user = c.get("reponse_utilisateur")
            idx_ok = c.get("reponse_correcte")
            est_correct = bool(c.get("est_correct"))
            expl = (c.get("explication") or "").strip()

            reponse_user = (
            choix[idx_user]
            if isinstance(idx_user, int) and 0 <= idx_user < len(choix)
            else "—"
        )
            bonne = (
            choix[idx_ok]
            if isinstance(idx_ok, int) and 0 <= idx_ok < len(choix)
            else "—"
        )

            lignes.append(f"{'✅' if est_correct else '❌'} Q{num}. {texte}")
            lignes.append(f"   Ta réponse : {reponse_user}")
            if not est_correct:
                lignes.append(f"   Bonne réponse : {bonne}")
            if expl:
                lignes.append(f"   💡 {expl}")
            lignes.append("")

        self.chat_repository.add_message(
        session_id, RoleMessageIA.ASSISTANT, "\n".join(lignes).strip()
    )

        return {
        "id": str(resultat.id),
        "session_id": str(session_id),
        "created_at": resultat.created_at.isoformat(),
        "score": data.score,
        "total": data.total,
        "pourcentage": data.pourcentage,
        "message": data.message,
        "corrections": corrections_raw,
    }
    
    
    
    
    def get_user_quiz_results(self, current_user) -> list[dict]:
        """Récupère tous les résultats de quiz ad hoc de l'utilisateur."""
        from app.models.chat_ia import ChatIASession

        resultats = self.quiz_ia_repository.list_for_user(current_user.id)

        # Récupérer les titres des sessions en une seule requête
        session_ids = [r.session_id for r in resultats if r.session_id]
        sessions_map = {}
        if session_ids:
            sessions = (
                self.db.query(ChatIASession.id, ChatIASession.titre)
                .filter(ChatIASession.id.in_(session_ids))
                .all()
            )
            sessions_map = {str(s.id): s.titre for s in sessions}

        return [
            {
                "id": str(r.id),
                "session_id": str(r.session_id) if r.session_id else None,
                "session_titre": sessions_map.get(str(r.session_id)) if r.session_id else None,
                "created_at": r.created_at.isoformat(),
                "score": r.score,
                "total": r.total,
                "pourcentage": r.pourcentage,
                "corrections": r.corrections,
                "message": r.message,
            }
            for r in resultats
        ]
