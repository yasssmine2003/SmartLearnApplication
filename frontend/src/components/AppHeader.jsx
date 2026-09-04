import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../store/authStore";
import { useNotificationsList, useUnreadCount, useMarkRead, useMarkAllRead } from "../hooks/useNotifications";
import { authService } from "../services/authService";

const TYPE_ICONS = { message: "💬", certificat: "🏆", systeme: "🔔" };

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "à l'instant";
  if (mins < 60) return `il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `il y a ${hours}h`;
  return new Date(dateStr).toLocaleDateString("fr-FR");
}

export default function AppHeader({ onMenuToggle }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const { data: notifications } = useNotificationsList();
  const { data: unreadCount } = useUnreadCount();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const handleLogout = async () => {
    setMenuOpen(false);
    try { await authService.logout(); } catch { /* fermeture locale malgré une erreur réseau */ }
    logout();
    queryClient.clear();
    navigate("/login");
  };

  const handleNotificationClick = (notif) => {
    if (!notif.lu) markRead.mutate(notif.id);
    setNotifOpen(false);
    if (notif.lien) navigate(notif.lien);
  };

  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="bg-white/80 backdrop-blur border-b border-slate-100 px-3 lg:px-7 h-14 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-3">
        {/* Menu hamburger mobile */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden w-9 h-9 rounded-xl bg-[#F0F7FF] flex items-center justify-center text-sky hover:bg-[#E8F0FE] transition"
          aria-label="Menu de navigation"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <span className="text-xs font-semibold text-ink-faint capitalize hidden sm:block">{today}</span>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="relative">
          <button
            onClick={() => { setNotifOpen((o) => !o); setMenuOpen(false); }}
            className="bg-[#F0F7FF] rounded-xl px-3 py-1.5 font-bold text-xs text-sky flex items-center gap-1.5"
          >
            🔔
            {unreadCount > 0 && (
              <span className="bg-red text-white rounded-full px-1.5 text-[10px] font-extrabold">{unreadCount}</span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-10 w-[min(20rem,calc(100vw-1.5rem))] bg-white rounded-2xl shadow-xl border border-[#E8F0FE] z-[100] overflow-hidden">
              <div className="px-[18px] py-3.5 border-b border-slate-100 flex justify-between items-center">
                <span className="font-extrabold text-sm text-ink">🔔 Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllRead.mutate()}
                    className="text-xs font-bold text-sky"
                  >
                    Tout marquer lu
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {!notifications?.length ? (
                  <div className="px-4 py-6 text-center text-ink-faint text-sm">Aucune notification.</div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      className={`w-full text-left flex gap-2.5 px-4 py-3 border-b border-[#F8FAFF] last:border-0 items-start transition ${
                        !n.lu ? "bg-sky/5" : "hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-xl">{TYPE_ICONS[n.type] || "🔔"}</span>
                      <div className="min-w-0">
                        <div className="text-[13px] text-ink font-semibold">{n.titre}</div>
                        {n.contenu && (
                          <div className="text-xs text-ink-soft truncate mt-0.5">{n.contenu}</div>
                        )}
                        <div className="text-[11px] text-ink-faint mt-1">{timeAgo(n.created_at)}</div>
                      </div>
                      {!n.lu && <span className="w-2 h-2 rounded-full bg-sky flex-shrink-0 mt-1.5" />}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => { setMenuOpen((o) => !o); setNotifOpen(false); }}
            className="w-8 h-8 bg-gradient-to-br from-green to-sky rounded-full flex items-center justify-center text-sm"
          >
            🦊
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-10 w-[min(14rem,calc(100vw-1.5rem))] bg-white rounded-2xl shadow-xl border border-[#E8F0FE] z-[100] overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100">
                <div className="font-extrabold text-sm text-ink truncate">{user?.full_name}</div>
                <div className="text-xs text-ink-faint">{user?.email}</div>
              </div>
              <button
                onClick={() => { setMenuOpen(false); navigate("/profile"); }}
                className="w-full text-left px-4 py-2.5 text-sm font-semibold text-ink hover:bg-slate-50 transition"
              >
                ⚙️ Mon profil
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-sm font-semibold text-red hover:bg-red/5 transition"
              >
                🚪 Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
