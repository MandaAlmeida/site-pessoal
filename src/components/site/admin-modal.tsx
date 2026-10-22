import { AdminProvider } from "@/components/admin/admin-context";
import { requireOwner } from "@/lib/auth-server";
import { EditModal } from "./edit-modal";

/** Abre uma tela do /admin num modal por cima do site, com o contexto que o editor precisa. */
export async function AdminModal({ children }: { children: React.ReactNode }) {
  const { supabase } = await requireOwner();
  const { data: nodes } = await supabase.from("pages").select("id, parent_id, position, title, icon, type, status").order("position");

  return (
    <AdminProvider initialNodes={nodes ?? []}>
      <EditModal>{children}</EditModal>
    </AdminProvider>
  );
}
