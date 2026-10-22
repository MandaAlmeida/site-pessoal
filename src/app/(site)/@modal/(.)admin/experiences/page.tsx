import ExperiencesPage from "@/app/admin/experiences/page";
import { AdminModal } from "@/components/site/admin-modal";

// Clicando em um link para /admin/experiences no site, abre a tela num modal.
export default function ExperiencesModal() {
  return (
    <AdminModal>
      <ExperiencesPage />
    </AdminModal>
  );
}
