import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import ProfileHeader from "./components/ProfileHeader";
import PersonalInfo from "./components/PersonalInfo";
import LearnerProfile from "./components/LearnerProfile";
import TutorProfile from "./components/TutorProfile";
import TrainerProfile from "./components/TrainerProfile";
import ManagerProfile from "./components/ManagerProfile";
import AdminProfile from "./components/AdminProfile";
import SecurityCard from "./components/SecurityCard";
import { Panel } from "./components/CommonProfile";

function RoleProfile({ role }) {
  switch (role) {
    case "apprenant":
      return <LearnerProfile />;
    case "tuteur":
      return <TutorProfile />;
    case "formateur":
      return <TrainerProfile />;
    case "responsable":
      return <ManagerProfile />;
    case "admin":
      return <AdminProfile />;
    default:
      return (
        <Panel title="Espace profil" description="Les informations de ce role seront bientot disponibles.">
          <p className="text-sm font-semibold text-ink-soft">
            Ton compte est actif. Les cartes specialisees s'afficheront automatiquement quand un role reconnu sera associe.
          </p>
        </Panel>
      );
  }
}

export default function Profile() {
  const user = useAuthStore((state) => state.user);
  const [editing, setEditing] = useState(false);

  return (
    <div className="max-w-6xl space-y-6">
      <ProfileHeader editing={editing} onEditingChange={setEditing} />
      <PersonalInfo onEditingChange={setEditing} />
      <RoleProfile role={user?.role} />
      <SecurityCard />
    </div>
  );
}
