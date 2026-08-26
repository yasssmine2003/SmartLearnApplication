import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import api from "../services/api";
import { authService } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import AuthLayout from "../layouts/AuthLayout";

const loginSchema = z.object({ email: z.string().email("Saisissez une adresse email valide"), password: z.string().min(1, "Le mot de passe est requis") });

export default function Login() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [serverError, setServerError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (formData) => {
    setServerError(null);
    try {
      const { data } = await authService.login(formData);
      const { data: user } = await api.get("/api/v1/auth/me", { headers: { Authorization: `Bearer ${data.access_token}` } });
      queryClient.clear();
      setAuth(user, data.access_token, data.refresh_token);
      navigate("/dashboard");
    } catch (err) {
      setServerError(err.response?.data?.detail || "Connexion impossible. Verifiez vos informations.");
    }
  };

  return (
    <AuthLayout eyebrow="Connexion" title="Bienvenue !" description="Connecte-toi à ton espace SmartKids"
      footer={<>Pas encore de compte ? <Link to="/register" className="font-extrabold text-primary hover:text-primary-dark">Créer un compte</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="form-field">
          <label htmlFor="login-email" className="form-label">Adresse email</label>
          <div className="relative"><Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" size={18} />
            <input id="login-email" type="email" autoComplete="email" {...register("email")} placeholder="nom@exemple.com" className="form-control pl-11" />
          </div>
          {errors.email && <p className="form-error"><AlertCircle size={14} />{errors.email.message}</p>}
        </div>
        <div className="form-field">
          <label htmlFor="login-password" className="form-label">Mot de passe</label>
          <div className="relative"><LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" size={18} />
            <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" {...register("password")} placeholder="Votre mot de passe" className="form-control pl-11 pr-11" />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="icon-button absolute right-1 top-1/2 -translate-y-1/2" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
          {errors.password && <p className="form-error"><AlertCircle size={14} />{errors.password.message}</p>}
        </div>
        {serverError && <div className="form-alert" role="alert">{serverError}</div>}
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? "Connexion en cours..." : <>Se connecter <ArrowRight size={18} /></>}</button>
      </form>
    </AuthLayout>
  );
}
