import type { Metadata } from "next";
import { AdminProvider } from "@/components/admin/admin-context";
import { CommandMenu } from "@/components/admin/command-menu";
import { MobileBar } from "@/components/admin/mobile-bar";
import { Sidebar } from "@/components/admin/sidebar";
import { requireOwner } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { supabase, user } = await requireOwner();

  const [{ data: nodes }, { data: profile }] = await Promise.all([
    supabase.from("pages").select("id, parent_id, position, title, icon, type, status").order("position"),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ]);

  return (
    <AdminProvider initialNodes={nodes ?? []}>
      <div className="flex min-h-dvh">
        <Sidebar name={profile?.full_name || user.email || ""} />
        <div className="min-w-0 flex-1">
          <MobileBar />
          {children}
        </div>
      </div>
      <CommandMenu />
    </AdminProvider>
  );
}
