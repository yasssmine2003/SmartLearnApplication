import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { authService } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import { useAgences } from "../hooks/useAgences";

const registerSchema = z.object({
  full_name: z.string().min(2, "Nom trop court"),
  email: z.string().email("Email invalide"),
  password: z.string().min(8, "8 caractères minimum"),
  confirmPassword: z.string(),
  role: z.enum(["apprenant", "formateur"]),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});

export default function Register() {
  const navigate = useNavigate();
  const queryClient = useQueryClient()
  queryClient.clear();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [serverError, setServerError] = useState(null);
  const { data: agences = [] } = useAgences();

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "apprenant" },
  });

  const selectedRole = watch("role");

  const onSubmit = async ({ full_name, email, password, role, agence_id }) => {
    setServerError(null);
    try {
      if (!agence_id) {
        setServerError("Veuillez sélectionner une agence.");
        return;
      }
      const payload = { full_name, email, password, role, agence_id };
      await authService.register(payload);
      const { data } = await authService.login({ email, password });
      const { data: user } = await api.get("/api/v1/auth/me", {
        headers: { Authorization: `Bearer ${data.access_token}` },
      });
      setAuth(user, data.access_token, data.refresh_token);
      navigate("/dashboard");
    } catch (err) {
      setServerError(err.response?.data?.detail || "Une erreur est survenue.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EFF6FF] to-[#F5F3FF] flex items-center justify-center p-5">
      <div className="bg-white rounded-[28px] p-10 sm:p-11 w-full max-w-[450px] shadow-[0_24px_64px_rgba(59,127,245,0.14)]">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🚀</div>
          <div className="font-extrabold text-2xl text-ink">Rejoins l'aventure !</div>
          <div className="text-ink-soft text-sm">Crée ton compte gratuitement</div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-3.5">
            <label className="block font-bold text-[13px] text-slate-700 mb-1.5">👤 Nom complet</label>
            <input {...register("full_name")} placeholder="Ton prénom et nom"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-3 text-sm outline-none transition" />
            {errors.full_name && <p className="text-red text-xs mt-1">{errors.full_name.message}</p>}
          </div>

          <div className="mb-3.5">
            <label className="block font-bold text-[13px] text-slate-700 mb-1.5">📧 Email</label>
            <input {...register("email")} placeholder="toi@exemple.com"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-3 text-sm outline-none transition" />
            {errors.email && <p className="text-red text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div className="mb-3.5">
            <label className="block font-bold text-[13px] text-slate-700 mb-1.5">🔒 Mot de passe</label>
            <input type="password" {...register("password")} placeholder="8 caractères minimum"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-3 text-sm outline-none transition" />
            {errors.password && <p className="text-red text-xs mt-1">{errors.password.message}</p>}
          </div>

          <div className="mb-4">
            <label className="block font-bold text-[13px] text-slate-700 mb-1.5">🔒 Confirmer</label>
            <input type="password" {...register("confirmPassword")} placeholder="••••••••"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-3 text-sm outline-none transition" />
            {errors.confirmPassword && <p className="text-red text-xs mt-1">{errors.confirmPassword.message}</p>}
          </div>

          <div className="mb-3.5">
            <label className="block font-bold text-[13px] text-slate-700 mb-1.5">🎯 Je suis</label>
            <select {...register("role")}
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-3 text-sm outline-none transition">
              <option value="apprenant">Apprenant</option>
              <option value="formateur">Formateur</option>
            </select>
          </div>

<div className="mb-4">
            <label className="block font-bold text-[13px] text-slate-700 mb-1.5">
              🏢 Agence <span className="text-red-500">*</span>
            </label>
            <select {...register("agence_id")}
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-3 text-sm outline-none transition">
              <option value="">Sélectionner une agence...</option>
              {agences.map((a) => (
                <option key={a.id} value={a.id}>{a.nom} — {a.ville}</option>
              ))}
            </select>
            {!agences.length && (
              <p className="text-red text-xs mt-1">Aucune agence disponible pour le moment.</p>
            )}
          </div>

          {serverError && <p className="text-red text-sm text-center mb-3">{serverError}</p>}

          <button type="submit" disabled={isSubmitting}
            className="w-full bg-gradient-to-br from-green to-sky text-white rounded-2xl py-3.5 font-extrabold text-base shadow-[0_6px_20px_rgba(34,197,94,0.3)] disabled:opacity-50 transition">
            {isSubmitting ? "Création..." : "Créer mon compte 🎉"}
          </button>
        </form>

        <div className="text-center mt-4 text-sm text-ink-soft">
          Déjà un compte ? <Link to="/login" className="text-sky font-extrabold">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}
