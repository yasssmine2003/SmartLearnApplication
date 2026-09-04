import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { ArrowUp, LayoutDashboard } from "lucide-react";
import Sidebar from "../components/Sidebar";
import AppHeader from "../components/AppHeader";
import BottomNav from "../components/BottomNav";
import { authService } from "../services/authService";

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const noPad = location.pathname === "/ai-tutor";

  // Détection du scroll pour afficher le bouton "retour en haut"
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sendHeartbeat = () => authService.heartbeat().catch(() => {});
    sendHeartbeat();
    const interval = window.setInterval(sendHeartbeat, 60000);
    return () => window.clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen bg-page">
      {/* Overlay mobile pour la sidebar */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      <Sidebar mobileOpen={sidebarOpen} onMobileClose={() => setSidebarOpen(false)} />

      <div className="ml-0 lg:ml-[248px] flex-1 flex flex-col min-w-0 transition-all duration-300 pb-16 lg:pb-0">
        <AppHeader onMenuToggle={() => setSidebarOpen((s) => !s)} />
        <main className={noPad ? "flex-1 min-w-0" : "flex-1 min-w-0 p-3 sm:p-5 lg:p-7"}>
          <div className={noPad ? "h-full" : "page-container"}><Outlet /></div>
        </main>
      </div>

      {/* Bouton flottant "Retour en haut" */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-30
            w-11 h-11 rounded-full
            bg-gradient-to-br from-sky to-violet text-white
            shadow-[0_4px_16px_rgba(59,127,245,0.35)]
            hover:shadow-[0_6px_20px_rgba(59,127,245,0.45)]
            active:scale-95
            flex items-center justify-center
            transition-all duration-200 ease-in-out
            animate-bounce-in"
          aria-label="Retour en haut"
        >
          <ArrowUp size={20} strokeWidth={3} />
        </button>
      )}

      {/* Bouton flottant "Tableau de bord" — visible uniquement quand on est en bas de page et pas déjà sur le dashboard */}
      {location.pathname !== "/dashboard" && showScrollTop && (
        <button
          onClick={() => navigate("/dashboard")}
          className="fixed bottom-20 lg:bottom-6 right-16 lg:right-20 z-30
            w-11 h-11 rounded-full
            bg-white text-sky
            shadow-[0_4px_16px_rgba(59,127,245,0.2)]
            hover:shadow-[0_6px_20px_rgba(59,127,245,0.3)]
            active:scale-95
            flex items-center justify-center
            transition-all duration-200 ease-in-out
            border border-sky/20"
          aria-label="Tableau de bord"
        >
          <LayoutDashboard size={18} />
        </button>
      )}

      {/* Navigation mobile en bas */}
      <BottomNav />
    </div>
  );
}
