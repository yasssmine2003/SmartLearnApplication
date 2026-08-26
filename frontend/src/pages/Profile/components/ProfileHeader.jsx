import { CalendarDays, Edit3, Mail, ShieldCheck, X } from "lucide-react";
import PageHeader from "../../../components/PageHeader";
import { useAuthStore } from "../../../store/authStore";
import { formatDate, getInitials, ROLE_LABELS } from "./profileUtils";

export default function ProfileHeader({ editing, onEditingChange }) {
  const user = useAuthStore((state) => state.user);
  const initials = getInitials(user?.full_name, user?.email);
  const roleLabel = ROLE_LABELS[user?.role] || user?.role || "Utilisateur";

  return (
    <>
      <PageHeader
        title="Mon profil"
        subtitle="Tes informations personnelles et la securite de ton compte"
        backTo="/dashboard"
        backLabel="Tableau de bord"
        actions={
          <button
            type="button"
            onClick={() => onEditingChange(!editing)}
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-slate-700"
          >
            {editing ? <X size={17} /> : <Edit3 size={17} />}
            {editing ? "Annuler" : "Modifier"}
          </button>
        }
      />

      <section className="profile-hero overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-[0_14px_40px_rgba(59,127,245,0.12)]">
        <div className="relative overflow-hidden bg-gradient-to-br from-sky via-violet to-pink px-5 py-8 sm:px-8">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-amber/30" />
          <div className="absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-white/10" />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-[2rem] border-4 border-white bg-gradient-to-br from-orange to-pink text-3xl font-black text-white shadow-xl">
                {initials}
              </div>
              <div className="text-white">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/20 px-3 py-1 text-xs font-extrabold backdrop-blur">
                  <ShieldCheck size={14} />
                  {roleLabel}
                </div>
                <h2 className="text-3xl font-black leading-tight sm:text-4xl">
                  {user?.full_name || "Utilisateur SmartKids"}
                </h2>
                <div className="mt-3 flex flex-wrap gap-3 text-sm font-bold text-white/90">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail size={16} />
                    {user?.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={16} />
                    Inscrit le {formatDate(user?.created_at)}
                  </span>
                </div>
              </div>
            </div>
            <div className="relative z-10 rounded-2xl border border-white/25 bg-white/20 px-4 py-3 text-white backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-wide text-white/80">Espace</p>
              <p className="mt-1 text-2xl font-black">{roleLabel}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
