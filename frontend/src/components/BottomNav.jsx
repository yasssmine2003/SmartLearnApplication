import { NavLink, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const NAV_ITEMS = [
  { label: "Accueil", path: "/dashboard", emoji: "🏠", roles: ["admin", "responsable", "formateur", "apprenant"] },
  { label: "Cours", path: "/courses", emoji: "📚", roles: ["admin", "responsable", "formateur", "apprenant"] },
  { label: "Certificats", path: "/certificats", emoji: "🏆", roles: ["admin", "responsable", "formateur", "apprenant"] },
  { label: "Profil", path: "/profile", emoji: "🦊", roles: ["admin", "responsable", "formateur", "apprenant"] },
];

/**
 * BottomNav — barre de navigation mobile en bas de l'écran
 * Apparaît uniquement sur les écrans < lg (1024px)
 */
export default function BottomNav() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  // Ne pas afficher sur les pages de chat / tuteur IA
  if (location.pathname === "/ai-tutor") return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-slate-200/80 lg:hidden safe-area-bottom"
      aria-label="Navigation mobile"
    >
      <div className="flex items-center justify-around px-2 py-1.5">
        {visibleItems.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== "/dashboard" && location.pathname.startsWith(item.path));
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={`
                flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl min-w-[60px]
                transition-all duration-150 ease-in-out
                ${isActive
                  ? "text-sky"
                  : "text-ink-faint hover:text-ink-soft"
                }
              `}
            >
              <span className={`text-xl leading-none transition-transform duration-150 ${isActive ? "scale-110" : ""}`}>
                {item.emoji}
              </span>
              <span className={`text-[10px] font-extrabold leading-tight ${isActive ? "text-sky" : "text-ink-faint"}`}>
                {item.label}
              </span>
              {isActive && (
                <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-gradient-to-r from-sky to-violet rounded-full" />
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

