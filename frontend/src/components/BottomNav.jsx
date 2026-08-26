import { Award, House, Library, UserRound } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const ITEMS = [
  { label: "Accueil", path: "/dashboard", icon: House },
  { label: "Cours", path: "/courses", icon: Library },
  { label: "Certificats", path: "/certificats", icon: Award },
  { label: "Profil", path: "/profile", icon: UserRound },
];

export default function BottomNav() {
  const location = useLocation();
  useAuthStore((state) => state.user);
  if (location.pathname === "/ai-tutor") return null;
  return <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-lg lg:hidden" aria-label="Navigation mobile"><div className="grid h-16 grid-cols-4 px-1">{ITEMS.map(({ label, path, icon: Icon }) => {
    const active = location.pathname === path || (path !== "/dashboard" && location.pathname.startsWith(path));
    return <NavLink key={path} to={path} className={`relative flex flex-col items-center justify-center gap-1 text-[10px] font-extrabold ${active ? "text-sky-dark" : "text-ink-faint"}`}>{active && <span className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-sky" />}<Icon size={20} strokeWidth={active ? 2.5 : 2} />{label}</NavLink>;
  })}</div></nav>;
}
