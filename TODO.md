# TODO — Consultation des réponses et chats Nova par le formateur

## Backend
- [x] dashboard_repository.py : méthode `get_apprenant_detail(formateur_id, apprenant_id)`
  - [x] Soumissions d'activités (quiz/exercices/projets) avec détail question par question
  - [x] Soumissions d'évaluations (fin de module / finale) avec détail question par question
  - [x] Quiz IA ad hoc (`quiz_ia_resultats`)
  - [x] Sessions de chat avec Nova + messages
- [x] schemas/dashboard.py : modèles Pydantic (`ApprenantDetailRead`, `SoumissionActiviteRead`, `SoumissionEvaluationRead`, `QuizIAResultatApprenantRead`, `ChatIASessionFormateurRead`, ...)
- [x] services/dashboard_service.py : méthode `get_apprenant_detail` (404 si non inscrit aux formations du formateur)
- [x] api/v1/dashboard.py : endpoint `GET /dashboard/formateur/apprenants/{apprenant_id}/detail`

## Frontend
- [x] services/dashboardService.js : méthode `apprenantDetail(apprenantId)`
- [x] hooks/useDashboard.js : hook `useApprenantDetail`
- [x] pages/ApprenantDetail.jsx : nouvelle page avec 3 onglets (Quiz de cours / Évaluations / Nova IA)
- [x] pages/MesApprenants.jsx : bouton « Voir réponses & chats » par apprenant
- [x] App.jsx : route `/apprenants/:apprenantId`

## Post-implémentation
- [ ] Tester l'endpoint backend (Uvicorn)
- [ ] Tester le rendu frontend (Vite)
