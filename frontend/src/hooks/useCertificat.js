import { useQuery, useMutation } from "@tanstack/react-query";
import { certificatService } from "../services/certificatService";
import { isValidUUID } from "../utils/isValidUUID";


export function useEligibiliteCertificat(formationId) {
  return useQuery({
    queryKey: ["eligibilite-certificat", formationId],
    queryFn: () => certificatService.checkEligibilite(formationId).then((res) => res.data),
    enabled: isValidUUID(formationId),
  });
}

export function useDownloadCertificat(formationTitre) {
  return useMutation({
    mutationFn: async (formationId) => {
      const res = await certificatService.download(formationId);
      // Transforme le blob binaire en lien de téléchargement déclenché automatiquement
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `certificat-${formationTitre}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    },
  });
}

export function useMyCertificats() {
  return useQuery({
    queryKey: ["mes-certificats"],
    queryFn: () => certificatService.listMine().then((res) => res.data),
  });
}
export function useCertificatsSupervision() {
  return useQuery({
    queryKey: ["certificats-supervision"],
    queryFn: () => certificatService.listSupervision().then((res) => res.data),
  });
}