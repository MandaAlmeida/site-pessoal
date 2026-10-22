import { AdminPageHeader } from "@/components/admin/form";
import { requireOwner } from "@/lib/auth-server";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const { supabase, user } = await requireOwner();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <AdminPageHeader emoji="🙋" title="Perfil" description="Textos, fotos e links que aparecem na página inicial." />
      {profile ? (
        <ProfileForm profile={profile} />
      ) : (
        <p className="rounded-xl bg-accent-soft p-4 text-sm">
          Seu usuário ainda não tem um perfil. Veja a seção “Primeiro acesso” do README para vinculá-lo.
        </p>
      )}
    </div>
  );
}
