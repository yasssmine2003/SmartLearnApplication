export const ROLE_LABELS = {
  admin: "Administrateur",
  responsable: "Responsable d'agence",
  formateur: "Formateur",
  tuteur: "Tuteur",
  apprenant: "Apprenant",
};

export const ROLE_STYLES = {
  admin: "bg-red/10 text-red border-red/20",
  responsable: "bg-violet/10 text-violet-dark border-violet/20",
  formateur: "bg-orange/10 text-orange-dark border-orange/20",
  tuteur: "bg-green/10 text-green-dark border-green/20",
  apprenant: "bg-sky/10 text-sky-dark border-sky/20",
};

export function formatDate(value) {
  if (!value) return "Date inconnue";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function getInitials(name, email) {
  const source = name?.trim() || email?.split("@")[0] || "U";
  return source
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function getProgressValue(item) {
  return Number(
    item?.progression_percent ??
      item?.progression_moyenne ??
      item?.progression ??
      item?.pourcentage ??
      0
  );
}

