import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateAgence, useUpdateAgence } from "../hooks/useAgences";

const schema = z.object({
  nom: z.string().min(2, "Nom trop court"),
  ville: z.string().min(2, "Ville requise"),
  adresse: z.string().optional(),
  telephone: z.string().optional(),
});

export default function AgenceFormModal({ agence, onClose }) {
  const isEdit = !!agence;
  const createAgence = useCreateAgence();
  const updateAgence = useUpdateAgence();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: agence || { nom: "", ville: "", adresse: "", telephone: "" },
  });

  const onSubmit = async (data) => {
    if (isEdit) {
      await updateAgence.mutateAsync({ id: agence.id, data });
    } else {
      await createAgence.mutateAsync(data);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-extrabold text-lg text-ink">{isEdit ? "Modifier l'agence" : "Nouvelle agence"}</h2>
          <button onClick={onClose} className="text-ink-faint hover:text-ink text-xl">✕</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          <div>
            <input {...register("nom")} placeholder="Nom de l'agence"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none" />
            {errors.nom && <p className="text-red text-xs mt-1">{errors.nom.message}</p>}
          </div>
          <div>
            <input {...register("ville")} placeholder="Ville"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none" />
            {errors.ville && <p className="text-red text-xs mt-1">{errors.ville.message}</p>}
          </div>
          <div>
            <input {...register("adresse")} placeholder="Adresse (optionnel)"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none" />
          </div>
          <div>
            <input {...register("telephone")} placeholder="Téléphone (optionnel)"
              className="w-full border-2 border-slate-200 focus:border-sky rounded-xl px-4 py-2.5 text-sm outline-none" />
          </div>

          <button type="submit" disabled={isSubmitting}
            className="w-full bg-gradient-to-br from-sky to-violet text-white rounded-xl py-2.5 font-extrabold text-sm disabled:opacity-50">
            {isSubmitting ? "Enregistrement..." : isEdit ? "Enregistrer" : "Créer"}
          </button>
        </form>
      </div>
    </div>
  );
}