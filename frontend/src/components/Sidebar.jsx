import { NavLink } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Tableau de bord", path: "/dashboard", emoji: "🏠", roles: ["admin", "responsable", "formateur", "apprenant"] },
  { label: "Agences", path: "/agences", emoji: "🏢", roles: ["admin", "responsable", "formateur"] },
  { label: "Utilisateurs", path: "/users", emoji: "👥", roles: ["admin", "responsable"] },
  { label: "Cours", path: "/courses", emoji: "📚", roles: ["admin", "responsable", "formateur", "apprenant"] },
{ label: "Tuteur IA", path: "/ai-tutor", emoji: "🤖", roles: ["apprenant"] },
  { label: "Badges", path: "/badges", emoji: "🏅", roles: ["apprenant"] },
  { label: "Certificats", path: "/certificats", emoji: "🏆", roles: ["admin", "responsable", "formateur", "apprenant"] },
  { label: "Mes apprenants", path: "/mes-apprenants", emoji: "🎓", roles: ["formateur"] },
  { label: "Messagerie", path: "/messagerie", emoji: "💬", roles: ["formateur", "apprenant"] },
];

export default function Sidebar({ mobileOpen = false, onMobileClose }) {
  const user = useAuthStore((state) => state.user);
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  return (
    <div
      className={`
        w-[236px] bg-white h-screen fixed left-0 top-0 flex flex-col
        shadow-[4px_0_24px_rgba(59,127,245,0.08)] z-50
        transition-transform duration-300 ease-in-out
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0
      `}
    >
      <div className="px-5 pt-[22px] pb-[18px] border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-[42px] h-[42px] bg-gradient-to-br from-sky to-violet rounded-[13px] flex items-center justify-center text-[22px] flex-shrink-0">
            🌟
          </div>
          <div>
            <div className="font-extrabold text-[15px] text-ink leading-tight">SmartLearn Kids</div>
            <div className="text-[10px] text-ink-soft font-semibold mt-0.5">by CNIPE</div>
          </div>
        </div>
        {/* Bouton fermeture mobile */}
        <button
          onClick={onMobileClose}
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-ink-faint hover:bg-slate-100 hover:text-ink transition"
          aria-label="Fermer le menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 px-2.5 py-3.5 overflow-y-auto">
        {visibleItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/dashboard"}
            onClick={onMobileClose}
            className={({ isActive }) =>
              `flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl mb-1 text-sm transition-all duration-150 ${
                isActive
                  ? "bg-gradient-to-br from-sky to-violet text-white font-extrabold shadow-[0_4px_12px_rgba(59,127,245,0.3)]"
                  : "text-ink-soft font-semibold hover:bg-[#F0F7FF] hover:text-sky-dark active:bg-[#E8F0FE]"
              }`
            }
          >
            <span className="text-[17px] leading-none">{item.emoji}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 pt-3.5 pb-[18px] border-t border-slate-100">
        <NavLink to="/profile" onClick={onMobileClose} className="flex items-center gap-2.5">
          <div className="w-[38px] h-[38px] bg-gradient-to-br from-green to-sky rounded-full flex items-center justify-center text-xl flex-shrink-0">
            🦊
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-extrabold text-[13px] text-ink truncate">{user?.full_name || "Utilisateur"}</div>
            <div className="text-[11px] text-ink-soft">{user?.role}</div>
          </div>
        </NavLink>
      </div>
    </div>
  );
}
