import EditPage from "@/app/admin/pages/[id]/page";
import { AdminModal } from "@/components/site/admin-modal";

// Clicando em "Editar" ou "Novo artigo" no site, abre o editor num modal.
export default function EditPageModal(props: PageProps<"/admin/pages/[id]">) {
  return (
    <AdminModal>
      <EditPage {...props} />
    </AdminModal>
  );
}
