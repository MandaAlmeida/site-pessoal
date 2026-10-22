import RoadmapPage from "@/app/admin/roadmap/page";
import { AdminModal } from "@/components/site/admin-modal";

// Clicando em um link para /admin/roadmap no site, abre a tela num modal.
export default function RoadmapModal() {
  return (
    <AdminModal>
      <RoadmapPage />
    </AdminModal>
  );
}
