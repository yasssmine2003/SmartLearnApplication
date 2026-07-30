import { useEffect, useState } from "react";
import { Check, Mail, Save, UserRound } from "lucide-react";
import { useAuthStore } from "../../../store/authStore";
import api from "../../../services/api";
import { Message } from "./CommonProfile";
import { ROLE_LABELS, ROLE_STYLES } from "./profileUtils";

export default function PersonalInfo({ onEditingChange }) {
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const [profileForm, setProfileForm] = useState({ full_name: "", bio: "", phone: "", age: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);
  const roleLabel = ROLE_LABELS[user?.role] || user?.role || "Utilisateur";

  useEffect(() => {
    setProfileForm({
      full_name: user?.full_name || "",
      bio: user?.bio || "",
      phone: user?.phone || "",
      age: user?.age ?? "",
    });
  }, [user?.full_name, user?.bio, user?.phone, user?.age]);

  const updateProfileField = (field, value) => {
    setProfileForm((current) => ({ ...current, [field]: value }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const payload = {
        full_name: profileForm.full_name,
        bio: profileForm.bio || null,
        phone: profileForm.phone || null,
        age: profileForm.age === "" ? null : Number(profileForm.age),
      };
      const { data: updatedUser } = await api.patch("/api/v1/auth/me", payload);
      setAuth(updatedUser, accessToken, refreshToken);
      setProfileMsg({ type: "success", text: "Profil mis a jour." });
      onEditingChange(false);
    } catch (err) {
      setProfileMsg({ type: "error", text: err.response?.data?.detail || "Impossible d'enregistrer le profil." });
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <form onSubmit={saveProfile} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-ink">Informations personnelles</h3>
          <p className="text-sm font-semibold text-ink-soft">Photo, nom, email, telephone, age et bio du compte.</p>
        </div>
        <UserRound className="text-sky" size={24} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-xs font-extrabold text-ink-soft">Nom complet</span>
          <input
            value={profileForm.full_name}
            onChange={(e) => updateProfileField("full_name", e.target.value)}
            className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky disabled:bg-slate-50 disabled:text-ink-soft"
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-xs font-extrabold text-ink-soft">Telephone</span>
          <input
            value={profileForm.phone}
            onChange={(e) => updateProfileField("phone", e.target.value)}
            placeholder="+216 ..."
            className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky disabled:bg-slate-50 disabled:text-ink-soft"
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-xs font-extrabold text-ink-soft">Age</span>
          <input
            type="number"
            min="0"
            max="120"
            value={profileForm.age}
            onChange={(e) => updateProfileField("age", e.target.value)}
            placeholder="Ex. 10"
            className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold outline-none transition focus:border-sky disabled:bg-slate-50 disabled:text-ink-soft"
          />
        </label>
        <label className="space-y-1.5 sm:col-span-2">
          <span className="text-xs font-extrabold text-ink-soft">Bio</span>
          <textarea
            value={profileForm.bio}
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
          disabled={savingProfile || !profileForm.full_name.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-sky px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-sky-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {savingProfile ? <Check size={18} /> : <Save size={18} />}
          {savingProfile ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
