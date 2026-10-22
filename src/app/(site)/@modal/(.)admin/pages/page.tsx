import PagesHome from "@/app/admin/pages/page";
import { AdminModal } from "@/components/site/admin-modal";

// Clicando em um link para /admin/pages no site, abre a lista num modal.
export default function PagesModal() {
  return (
    <AdminModal>
      <PagesHome />
    </AdminModal>
  );
}
