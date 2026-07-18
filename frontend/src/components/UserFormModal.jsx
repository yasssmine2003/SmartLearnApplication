import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { useCreateUser, useUpdateUser } from "../hooks/useUsers";

const schema = z.object({
  full_name: z.string().min(2, "Nom trop court"),
  email: z.string().email("Email invalide"),
  password: z.string().optional(),
  role: z.enum(["admin", "responsable", "formateur", "apprenant"]),
});

export default function UserFormModal({ user, onClose }) {
  const isEdit = !!user;
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: user
      ? { full_name: user.full_name, email: user.email, role: user.role }
      : { role: "apprenant" },
  });

  const onSubmit = async (data) => {
    if (isEdit) {
      const { password, ...rest } = data;
      await updateUser.mutateAsync({ id: user.id, data: rest });
    } else {
      await createUser.mutateAsync(data);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {isEdit ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input {...register("full_name")} placeholder="Nom complet"
              className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400" />
            {errors.full_name && <p className="text-red-500 text-sm mt-1">{errors.full_name.message}</p>}
          </div>

          <div>
            <input {...register("email")} placeholder="Email" disabled={isEdit}
              className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100" />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
          </div>

          {!isEdit && (
            <div>
              <input {...register("password")} type="password" placeholder="Mot de passe"
                className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>
          )}

          <div>
            <select {...register("role")}
              className="w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400">
              <option value="admin">Administrateur</option>
              <option value="responsable">Responsable</option>
              <option value="formateur">Formateur</option>
              <option value="apprenant">Apprenant</option>
            </select>
          </div>

          <button type="submit" disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-semibold transition disabled:opacity-50">
            {isSubmitting ? "Enregistrement..." : isEdit ? "Enregistrer" : "Créer"}
          </button>
        </form>
      </div>
    </div>
  );
}