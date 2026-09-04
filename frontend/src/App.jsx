import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AITutor from "./pages/AITutor";
import Users from "./pages/Users";
import Agences from "./pages/Agences";
import AgenceDetail from "./pages/AgenceDetail";
import Courses from "./pages/Courses";
import FormationDetail from "./pages/FormationDetail";
import CoursPlayer from "./pages/CoursPlayer";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import ActiviteDetail from "./pages/ActiviteDetail";
import RoleRoute from "./components/RoleRoute";  
import Certificats from "./pages/Certificats";
import MesApprenants from "./pages/MesApprenants";
import Messagerie from "./pages/Messagerie";
import EvaluationDetail from "./pages/EvaluationDetail";
import ApprenantDetail from "./pages/ApprenantDetail";
import Badges from "./pages/Badges";
import HistoriqueApprenants from "./pages/HistoriqueApprenants";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Routes publiques */}
          <Route path="/" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Routes protégées (authentification requise) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {/* Routes accessibles à tous les rôles connectés */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:id" element={<FormationDetail />} />
              <Route path="/courses/:id/player" element={<CoursPlayer />} />
              <Route path="/activites/:id" element={<ActiviteDetail />} />
              <Route path="/certificats" element={<Certificats />} /> {}
              <Route path="/mes-apprenants" element={<MesApprenants />} />
              <Route element={<RoleRoute allowedRoles={["apprenant"]} />}><Route path="/mon-historique" element={<HistoriqueApprenants own />} /></Route>
              <Route path="/messagerie" element={<Messagerie />} />
              <Route path="/evaluations/:id" element={<EvaluationDetail />} />
<Route path="/apprenants/:apprenantId" element={<ApprenantDetail />} />
              <Route path="/badges" element={<Badges />} />
              {/* Routes réservées admin + responsable + formateur */}
              <Route element={<RoleRoute allowedRoles={["admin", "responsable", "formateur"]} />}>
                <Route path="/agences" element={<Agences />} />
                <Route path="/agences/:id" element={<AgenceDetail />} />
              </Route>
              <Route path="/historique-apprenants" element={<HistoriqueApprenants />} />


              {/* Routes réservées admin + responsable uniquement */}
              <Route element={<RoleRoute allowedRoles={["admin", "responsable"]} />}>
                <Route path="/users" element={<Users />} />
              </Route>

              {/* Routes réservées apprenant */}
              <Route element={<RoleRoute allowedRoles={["apprenant"]} />}>
                <Route path="/ai-tutor" element={<AITutor />} />
                {/* /certificats a été retiré d'ici */}
              </Route>
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
