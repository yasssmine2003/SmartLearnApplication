# Plan d'amélioration de la navigation IHM — Progression

## ✅ Étape 1 : Créer le composant `PageHeader` réutilisable ✅
- [x] Créer `frontend/src/components/PageHeader.jsx`
  - Props : title, subtitle, breadcrumbs, backTo, backLabel, actions
  - Design cohérent avec le thème (sky/violet)

## ✅ Étape 2 : En-têtes de page standardisés ✅
- [x] `Courses.jsx` — en-tête standardisé avec PageHeader + retour dashboard
- [x] `FormationDetail.jsx` — breadcrumb Cours > Formation + bouton retour catalogue
- [x] `AgenceDetail.jsx` — breadcrumb Agences > Agence + retour
- [x] `Agences.jsx` — en-tête standardisé + retour dashboard
- [x] `Profile.jsx` — breadcrumb + retour dashboard
- [x] `MesApprenants.jsx` — en-tête standardisé + retour dashboard
- [x] `EvaluationDetail.jsx` — breadcrumb Cours > Formation > Évaluation + retour formation
- [x] `ActiviteDetail.jsx` — breadcrumb Cours > Activité + retour
- [x] `Certificats.jsx` — en-tête standardisé + retour dashboard
- [x] `Users.jsx` — uniformisé avec le thème + PageHeader + retour dashboard

## ✅ Étape 3 : Boutons "Retour" ajoutés sur toutes les pages ✅
- [x] **Pages listes** (Courses, Agences, Users, Certificats, MesApprenants) → retour vers `/dashboard`
- [x] **Pages détail** (FormationDetail, AgenceDetail) → retour vers la liste parente
- [x] **Pages contextuelles** (ActiviteDetail, EvaluationDetail) → retour vers la formation/cours parent
- [x] **CoursPlayer** → retour formation + navigation Précédent/Suivant entre les cours
- [x] **Profile** → retour vers le dashboard

## ✅ Étape 4 : Navigation contextuelle améliorée ✅
- [x] Breadcrumbs (fil d'Ariane) ajoutés aux pages de détail
- [x] Boutons "Retour" contextuels partout
- [x] Liens entre FormationDetail → Activités, Évaluations, Lecteur

## ✅ Étape 5 : Navigation mobile ✅
- [x] Sidebar responsive déjà existante dans CoursPlayer
- [x] Overlay mobile pour la Sidebar déjà présent

## ✅ Étape 6 : Indicateurs de position ✅
- [x] Sidebar active state avec gradient from-sky to-violet
- [x] Breadcrumbs indiquent clairement la position actuelle
- [x] Sous-titres contextuels dans chaque page via PageHeader

