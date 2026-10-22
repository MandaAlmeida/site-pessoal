import { AdminPageHeader } from "@/components/admin/form";
import { requireOwner } from "@/lib/auth-server";
import { RoadmapEditor } from "./roadmap-editor";

export default async function RoadmapPage() {
  const { supabase } = await requireOwner();
  const { data } = await supabase.from("roadmap_items").select("*").order("position");

  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <AdminPageHeader emoji="🗺️" title="Roadmap de estudos" description="Tópicos com status: estudando, próximo ou concluído." />
      <RoadmapEditor initial={data ?? []} />
    </div>
  );
}
