import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { authService } from "../services/authService";
import { useAuthStore } from "../store/authStore";

const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

export default function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [serverError, setServerError] = useState(null);
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (formData) => {
    setServerError(null);
    try {
      const { data } = await authService.login(formData);
      const { data: user } = await api.get("/api/v1/auth/me", {
        headers: { Authorization: `Bearer ${data.access_token}` },
      });
      queryClient.clear(); // ← vide le cache AVANT d'installer la nouvelle session
      setAuth(user, data.access_token, data.refresh_token);
      navigate("/dashboard");
    } catch (err) {
      setServerError(err.response?.data?.detail || "Une erreur est survenue.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EFF6FF] to-[#F5F3FF] flex items-center justify-center p-5">
      <div className="bg-white rounded-[28px] p-10 sm:p-11 w-full max-w-[450px] shadow-[0_24px_64px_rgba(59,127,245,0.14)]">
        <div className="text-center mb-7">
          <div className="text-5xl mb-2">👋</div>
          <div className="font-extrabold text-2xl text-ink">Content de te revoir !</div>
          <div className="text-ink-soft text-sm mt-1">Connecte-toi pour continuer ton aventure</div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4">
            <label className="block font-bold text-[13px] text-slate-700 mb-1.5">📧 Email</label>
            <input
              {...register("email")}
              placeholder="toi@exemple.com"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-3 text-sm outline-none transition"
            />
            {errors.email && <p className="text-red text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div className="mb-4">
            <label className="block font-bold text-[13px] text-slate-700 mb-1.5">🔒 Mot de passe</label>
            <input
              type="password"
              {...register("password")}
              placeholder="Ton mot de passe"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-3 text-sm outline-none transition"
            />
            {errors.password && <p className="text-red text-xs mt-1">{errors.password.message}</p>}
          </div>

          {serverError && <p className="text-red text-sm text-center mb-3">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-br from-sky to-violet text-white rounded-2xl py-3.5 font-extrabold text-base shadow-[0_6px_20px_rgba(59,127,245,0.3)] disabled:opacity-50 transition"
          >
            {isSubmitting ? "Connexion..." : "Connexion 🚀"}
          </button>
        </form>

        <div className="text-center mt-5 text-sm text-ink-soft">
          Pas de compte ?{" "}
          <Link to="/register" className="text-sky font-extrabold">Créer un compte</Link>
        </div>
      </div>
    </div>
  );
}