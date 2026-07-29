import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  BookOpenCheck,
  CalendarDays,
  Check,
  Edit3,
  Lock,
  Mail,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { useMyCertificats } from "../hooks/useCertificat";
import { useMesFormations } from "../hooks/useProgression";
import { useAuthStore } from "../store/authStore";
import PageHeader from "../components/PageHeader";
import api from "../services/api";

const ROLE_LABELS = {
  admin: "Administrateur",
  responsable: "Responsable d'agence",
  formateur: "Formateur",
  apprenant: "Apprenant",
};

const ROLE_STYLES = {
  admin: "bg-red/10 text-red border-red/20",
  responsable: "bg-violet/10 text-violet-dark border-violet/20",
  formateur: "bg-orange/10 text-orange-dark border-orange/20",
  apprenant: "bg-sky/10 text-sky-dark border-sky/20",
};

function formatDate(value) {
  if (!value) return "Date inconnue";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function getInitials(name, email) {
  const source = name?.trim() || email?.split("@")[0] || "U";
  return source
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function getProgressValue(item) {
  return Number(
    item?.progression_percent ??
      item?.progression_moyenne ??
      item?.progression ??
      item?.pourcentage ??
      0
  );
}

function StatCard({ icon: Icon, label, value, detail, accent }) {
  return (
    <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-ink-faint">
            {label}
          </p>
          <div className="mt-2 text-3xl font-black text-ink">{value}</div>
        </div>
        <div className={`rounded-2xl p-3 ${accent}`}>
          <Icon size={22} strokeWidth={2.6} />
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-ink-soft">{detail}</p>
    </div>
  );
}

function Message({ value }) {
  if (!value) return null;
  return (
    <p
      className={`rounded-xl px-3 py-2 text-sm font-bold ${
        value.type === "success"
          ? "bg-green/10 text-green-dark"
          : "bg-red/10 text-red"
      }`}
    >
      {value.text}
    </p>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const logout = useAuthStore((state) => state.logout);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  const { data: formations = [], isLoading: loadingFormations } = useMesFormations();
  const { data: certificats = [], isLoading: loadingCertificats } = useMyCertificats();

  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || "",
    bio: user?.bio || "",
    phone: user?.phone || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const stats = useMemo(() => {
    const items = Array.isArray(formations) ? formations : [];
    const average = items.length
      ? Math.round(items.reduce((sum, item) => sum + getProgressValue(item), 0) / items.length)
      : 0;
    const completed = items.filter((item) => getProgressValue(item) >= 100).length;
    return {
      formations: items.length,
      average,
      completed,
      certificats: Array.isArray(certificats) ? certificats.length : 0,
    };
  }, [formations, certificats]);

  const updateProfileField = (field, value) => {
    setProfileForm((current) => ({ ...current, [field]: value }));
  };

  const saveProfile = async (e) => {
    e?.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const payload = {
        full_name: profileForm.full_name,
        bio: profileForm.bio || null,
        phone: profileForm.phone || null,
      };
      const { data: updatedUser } = await api.patch("/api/v1/auth/me", payload);
      setAuth(updatedUser, accessToken, refreshToken);
      setProfileMsg({ type: "success", text: "Profil mis a jour." });
      setEditing(false);
    } catch (err) {
      setProfileMsg({ type: "error", text: err.response?.data?.detail || "Impossible d'enregistrer le profil." });
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    setPwdMsg(null);
    try {
      await api.patch("/api/v1/auth/me/password", {
        ancien_mot_de_passe: oldPwd,
        nouveau_mot_de_passe: newPwd,
      });
      setOldPwd("");
      setNewPwd("");
      setPwdMsg({ type: "success", text: "Mot de passe mis a jour." });
    } catch (err) {
      setPwdMsg({ type: "error", text: err.response?.data?.detail || "Impossible de changer le mot de passe." });
    } finally {
      setSavingPwd(false);
    }
  };

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete("/api/v1/auth/me");
      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      setPwdMsg({ type: "error", text: err.response?.data?.detail || "Impossible de supprimer le compte." });
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const initials = getInitials(user?.full_name, user?.email);
  const roleLabel = ROLE_LABELS[user?.role] || user?.role || "Utilisateur";

  return (
    <div className="max-w-6xl space-y-6">
      <PageHeader
        title="Mon profil"
        subtitle="Tes informations personnelles et la securite de ton compte"
        backTo="/dashboard"
        backLabel="Tableau de bord"
        actions={
          <button
            type="button"
            onClick={() => setEditing((value) => !value)}
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-slate-700"
          >
            {editing ? <X size={17} /> : <Edit3 size={17} />}
            {editing ? "Annuler" : "Modifier"}
          </button>
        }
      />

      <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-sky via-violet to-green px-5 py-8 sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl border-4 border-white bg-ink text-3xl font-black text-white shadow-lg">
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
            <div className="rounded-2xl border border-white/25 bg-white/20 px-4 py-3 text-white backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-wide text-white/80">
                Progression moyenne
              </p>
              <p className="mt-1 text-3xl font-black">{loadingFormations ? "..." : `${stats.average}%`}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={BookOpenCheck}
          label="Formations"
          value={loadingFormations ? "..." : stats.formations}
          detail={`${stats.average}% de progression moyenne`}
          accent="bg-sky/10 text-sky"
        />
        <StatCard
          icon={Award}
          label="Certificats"
          value={loadingCertificats ? "..." : stats.certificats}
          detail="Certificats obtenus"
          accent="bg-amber/10 text-amber"
        />
        <StatCard
          icon={Sparkles}
          label="Parcours termines"
          value={loadingFormations ? "..." : stats.completed}
          detail="Formations completees a 100%"
          accent="bg-green/10 text-green-dark"
        />
      </section>

      <div className="grid gap-6">
        <form onSubmit={saveProfile} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-ink">Informations personnelles</h3>
              <p className="text-sm font-semibold text-ink-soft">Ces donnees personnalisent ton espace.</p>
            </div>
            <UserRound className="text-sky" size={24} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="text-xs font-extrabold text-ink-soft">Nom complet</span>
              <input
                value={profileForm.full_name}
                disabled={!editing}
                onChange={(e) => updateProfileField("full_name", e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky disabled:bg-slate-50 disabled:text-ink-soft"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-extrabold text-ink-soft">Telephone</span>
              <input
                value={profileForm.phone}
                disabled={!editing}
                onChange={(e) => updateProfileField("phone", e.target.value)}
                placeholder="+216 ..."
                className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky disabled:bg-slate-50 disabled:text-ink-soft"
              />
            </label>
            <label className="space-y-1.5 sm:col-span-2">
              <span className="text-xs font-extrabold text-ink-soft">Bio</span>
              <textarea
                value={profileForm.bio}
                disabled={!editing}
                onChange={(e) => updateProfileField("bio", e.target.value)}
                rows={4}
                placeholder="Quelques mots sur toi..."
                className="w-full resize-none rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky disabled:bg-slate-50 disabled:text-ink-soft"
              />
            </label>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-extrabold text-ink-soft">Email</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-black text-ink">
                <Mail size={16} className="text-sky" />
                {user?.email}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-extrabold text-ink-soft">Role</p>
              <p className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-black ${ROLE_STYLES[user?.role] || "border-slate-200 bg-slate-100 text-ink-soft"}`}>
                {roleLabel}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <Message value={profileMsg} />
            <button
              type="submit"
              disabled={!editing || savingProfile || !profileForm.full_name.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-sky px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-sky-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingProfile ? <Check size={18} /> : <Save size={18} />}
              {savingProfile ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>

      <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-ink">Securite</h3>
            <p className="text-sm font-semibold text-ink-soft">Mot de passe et actions sensibles du compte.</p>
          </div>
          <Lock className="text-orange" size={24} />
        </div>

        <form onSubmit={savePassword} className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <label className="space-y-1.5">
            <span className="text-xs font-extrabold text-ink-soft">Mot de passe actuel</span>
            <input
              type="password"
              value={oldPwd}
              onChange={(e) => setOldPwd(e.target.value)}
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-extrabold text-ink-soft">Nouveau mot de passe</span>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="8 caracteres minimum"
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky"
            />
          </label>
          <button
            type="submit"
            disabled={savingPwd || !oldPwd || !newPwd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-extrabold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={18} />
            {savingPwd ? "..." : "Changer"}
          </button>
        </form>
        <div className="mt-4 space-y-4">
          <Message value={pwdMsg} />
          <div className="flex flex-col gap-3 rounded-2xl border border-red/15 bg-red/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-black text-red">Supprimer le compte</p>
              <p className="text-sm font-semibold text-ink-soft">Le compte sera desactive et la session fermee.</p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-red/90"
            >
              <Trash2 size={17} />
              Supprimer
            </button>
          </div>
        </div>
      </section>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red/10 text-red">
              <Trash2 size={24} />
            </div>
            <h3 className="text-xl font-black text-ink">Confirmer la suppression</h3>
            <p className="mt-2 text-sm font-semibold text-ink-soft">
              Cette action desactive ton compte et te deconnecte immediatement.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-extrabold text-ink transition hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={deleteAccount}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-red/90 disabled:opacity-50"
              >
                <Trash2 size={17} />
                {deleting ? "Suppression..." : "Supprimer mon compte"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
