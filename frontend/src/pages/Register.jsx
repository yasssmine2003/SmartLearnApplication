import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowRight } from "lucide-react";
import api from "../services/api";
import { authService } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import { useAgences } from "../hooks/useAgences";
import AuthLayout from "../layouts/AuthLayout";

const registerSchema = z.object({ full_name: z.string().min(2, "Saisissez votre nom complet"), email: z.string().email("Saisissez une adresse email valide"), password: z.string().min(8, "Utilisez au moins 8 caracteres"), confirmPassword: z.string(), role: z.enum(["apprenant", "formateur"]), agence_id: z.string().min(1, "Selectionnez une agence") }).refine((data) => data.password === data.confirmPassword, { message: "Les mots de passe ne correspondent pas", path: ["confirmPassword"] });

function FieldError({ error }) { return error ? <p className="form-error"><AlertCircle size={14} />{error.message}</p> : null; }

export default function Register() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [serverError, setServerError] = useState(null);
  const { data: agences = [], isLoading: agencesLoading } = useAgences();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(registerSchema), defaultValues: { role: "apprenant", agence_id: "" } });

  const onSubmit = async ({ full_name, email, password, role, agence_id }) => {
    setServerError(null);
    try {
      await authService.register({ full_name, email, password, role, agence_id });
      const { data } = await authService.login({ email, password });
      const { data: user } = await api.get("/api/v1/auth/me", { headers: { Authorization: `Bearer ${data.access_token}` } });
      queryClient.clear();
      setAuth(user, data.access_token, data.refresh_token);
      navigate("/dashboard");
    } catch (err) { setServerError(err.response?.data?.detail || "Creation du compte impossible pour le moment."); }
  };

  return (
    <AuthLayout eyebrow="Inscription" title="Crée ton compte" description="Commence ton aventure avec SmartKids."
      footer={<>Vous avez déjà un compte ? <Link to="/login" className="font-extrabold text-primary hover:text-primary-dark">Se connecter</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="form-field"><label htmlFor="full-name" className="form-label">Nom complet</label><input id="full-name" autoComplete="name" {...register("full_name")} placeholder="Prenom et nom" className="form-control" /><FieldError error={errors.full_name} /></div>
        <div className="form-field"><label htmlFor="register-email" className="form-label">Adresse email</label><input id="register-email" type="email" autoComplete="email" {...register("email")} placeholder="nom@exemple.com" className="form-control" /><FieldError error={errors.email} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="form-field"><label htmlFor="register-password" className="form-label">Mot de passe</label><input id="register-password" type="password" autoComplete="new-password" {...register("password")} placeholder="8 caracteres minimum" className="form-control" /><FieldError error={errors.password} /></div>
          <div className="form-field"><label htmlFor="confirm-password" className="form-label">Confirmation</label><input id="confirm-password" type="password" autoComplete="new-password" {...register("confirmPassword")} placeholder="Confirmez le mot de passe" className="form-control" /><FieldError error={errors.confirmPassword} /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="form-field"><label htmlFor="role" className="form-label">Profil</label><select id="role" {...register("role")} className="form-control"><option value="apprenant">Apprenant</option><option value="formateur">Formateur</option></select></div>
          <div className="form-field"><label htmlFor="agence" className="form-label">Agence</label><select id="agence" {...register("agence_id")} disabled={agencesLoading} className="form-control"><option value="">{agencesLoading ? "Chargement..." : "Selectionner"}</option>{agences.map((a) => <option key={a.id} value={a.id}>{a.nom} - {a.ville}</option>)}</select><FieldError error={errors.agence_id} /></div>
        </div>
        {serverError && <div className="form-alert" role="alert">{serverError}</div>}
        <button type="submit" disabled={isSubmitting || agencesLoading || !agences.length} className="btn-primary w-full">{isSubmitting ? "Creation en cours..." : <>Creer mon compte <ArrowRight size={18} /></>}</button>
        {!agencesLoading && !agences.length && <p className="text-center text-xs font-bold text-amber">Aucune agence n'est disponible actuellement.</p>}
      </form>
    </AuthLayout>
  );
}
