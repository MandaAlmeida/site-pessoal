import { AdminPageHeader } from "@/components/admin/form";
import { requireOwner } from "@/lib/auth-server";
import { ExperiencesEditor } from "./experiences-editor";

export default async function ExperiencesPage() {
  const { supabase } = await requireOwner();
  const { data } = await supabase.from("experiences").select("*").order("position").order("start_date", { ascending: false });

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <AdminPageHeader
        emoji="💼"
        title="Experiências"
        description="A timeline da home. As 3 primeiras empresas também aparecem no hero, com logo."
      />
      <ExperiencesEditor initial={data ?? []} />
    </div>
  );
}
