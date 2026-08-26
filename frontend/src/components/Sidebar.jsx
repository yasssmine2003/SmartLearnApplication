import { NavLink } from "react-router-dom";
import { Award, Bot, Building2, GraduationCap, LayoutDashboard, Library, MessageCircle, ShieldCheck, UserRound, UsersRound, X, History } from "lucide-react";
import { useAuthStore } from "../store/authStore";
import BrandMark from "./BrandMark";

const NAV_ITEMS = [
  { label: "Tableau de bord", path: "/dashboard", icon: LayoutDashboard, roles: ["admin", "responsable", "formateur", "apprenant"] },
  { label: "Agences", path: "/agences", icon: Building2, roles: ["admin", "responsable", "formateur"] },
  { label: "Utilisateurs", path: "/users", icon: UsersRound, roles: ["admin", "responsable"] },
  { label: "Cours", path: "/courses", icon: Library, roles: ["admin", "responsable", "formateur", "apprenant"] },
  { label: "Tuteur IA", path: "/ai-tutor", icon: Bot, roles: ["apprenant"] },
  { label: "Badges", path: "/badges", icon: ShieldCheck, roles: ["apprenant"] },
  { label: "Certificats", path: "/certificats", icon: Award, roles: ["admin", "responsable", "formateur", "apprenant"] },
  { label: "Mes apprenants", path: "/mes-apprenants", icon: GraduationCap, roles: ["formateur"] },
  { label: "Historique apprenants", path: "/historique-apprenants", icon: History, roles: ["formateur"] },
  { label: "Mon historique", path: "/mon-historique", icon: History, roles: ["apprenant"] },
  { label: "Messagerie", path: "/messagerie", icon: MessageCircle, roles: ["formateur", "apprenant"] },
];

export default function Sidebar({ mobileOpen = false, onMobileClose }) {
  const user = useAuthStore((state) => state.user);
  return (
    <aside className={`fixed left-0 top-0 z-50 flex h-screen w-[248px] flex-col border-r border-slate-200/80 bg-white transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
      <div className="flex h-[72px] items-center justify-between border-b border-slate-100 px-5"><BrandMark compact to="/dashboard" /><button onClick={onMobileClose} className="icon-button lg:hidden" aria-label="Fermer le menu"><X size={19} /></button></div>
      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Navigation principale">
        <p className="mb-2 px-3 text-[10px] font-extrabold uppercase text-ink-faint" style={{ letterSpacing: ".08em" }}>Espace de travail</p>
        {NAV_ITEMS.filter((item) => item.roles.includes(user?.role)).map(({ label, path, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === "/dashboard"} onClick={onMobileClose} className={({ isActive }) => `mb-1 flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-bold transition ${isActive ? "bg-sky/10 text-sky-dark" : "text-ink-soft hover:bg-slate-50 hover:text-ink"}`}>
            <Icon size={18} strokeWidth={2.2} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-100 p-3">
        <NavLink to="/profile" onClick={onMobileClose} className="flex items-center gap-3 rounded-lg p-2.5 transition hover:bg-slate-50">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky/10 font-extrabold text-sky-dark">{user?.full_name?.charAt(0)?.toUpperCase() || <UserRound size={18} />}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-extrabold text-ink">{user?.full_name || "Utilisateur"}</span><span className="block text-[11px] font-semibold capitalize text-ink-faint">{user?.role}</span></span>
        </NavLink>
      </div>
    </aside>
  );
}
