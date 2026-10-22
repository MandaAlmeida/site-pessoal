import ProfilePage from "@/app/admin/profile/page";
import { AdminModal } from "@/components/site/admin-modal";

// Clicando em um link para /admin/profile no site, abre a tela num modal.
export default function ProfileModal() {
  return (
    <AdminModal>
      <ProfilePage />
    </AdminModal>
  );
}
