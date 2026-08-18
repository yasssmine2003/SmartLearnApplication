# TODO — Système de badges de motivation pour les apprenants

## Backend
- [x] `models/badge.py` : modèle `Badge` (catalogue) + `BadgeObtenu` (attribution), enum `CategorieBadge`
- [x] `models/notification.py` : ajout de `TypeNotification.BADGE`
- [x] `alembic/versions/b5f3e7a9c2d4_add_badges_tables.py` : migration tables badges + seed catalogue initial (9 badges)
- [x] `repositories/badge_repository.py` : accès catalogue + attributions
- [x] `services/badge_service.py` : évaluation des critères + attribution automatique + notifications
- [x] `api/v1/badges.py` : endpoints `mes-badges`, `mes-badges/count`, `apprenants/{id}`
- [x] `services/certificat_service.py` : attribution automatique des badges à l'obtention d'un certificat
- [x] `services/progression_service.py` : attribution automatique des badges à la complétion d'un cours
- [x] `main.py` : enregistrement du router badges

## Frontend
- [x] `services/badgeService.js` : client API
- [x] `hooks/useBadges.js` : hooks React Query (`useMesBadges`, `useMesBadgesCount`, `useBadgesApprenant`)
- [x] `pages/Badges.jsx` : page de collection de badges (débloqués / verrouillés)
- [x] `App.jsx` : route `/badges`
- [x] `components/Sidebar.jsx` : lien de navigation « Badges » pour apprenant
- [x] `pages/DashboardApprenant.jsx` : carte d'accès aux badges + compteur sur le dashboard
- [x] `pages/Profile/components/LearnerProfile.jsx` : compteur de badges réel dans les stats
- [x] `pages/ApprenantDetail.jsx` : onglet « Badges » vue formateur

## Post-implémentation
- [ ] Appliquer la migration (`alembic upgrade head`)
- [ ] Tester l'endpoint backend (Uvicorn)
- [ ] Tester le rendu frontend (Vite)
- [ ] (Optionnel) Attribuer des badges aux données existantes (séeder)

