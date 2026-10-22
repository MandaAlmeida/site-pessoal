import { notFound } from "next/navigation";
import { PageEditor } from "@/components/editor/page-editor";
import { requireOwner } from "@/lib/auth-server";

export default async function EditPage({ params }: PageProps<"/admin/pages/[id]">) {
  const { id } = await params;
  const { supabase } = await requireOwner();

  const [{ data: page }, { data: pageTags }, { data: allTags }] = await Promise.all([
    supabase.from("pages").select("*").eq("id", id).maybeSingle(),
    supabase.from("page_tags").select("tags(name)").eq("page_id", id),
    supabase.from("tags").select("name").order("name"),
  ]);

  if (!page) notFound();

  const tags = (pageTags ?? []).map((pt) => pt.tags?.name).filter((n): n is string => Boolean(n));

  return <PageEditor key={page.id} page={page} tags={tags} allTags={(allTags ?? []).map((t) => t.name)} />;
}
