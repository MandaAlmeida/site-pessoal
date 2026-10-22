import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { OwnerBar, OwnerProvider } from "@/components/site/owner";
import { getProfile } from "@/lib/data/public";

// `modal`: telas do /admin abertas por cima do site (rotas interceptadas em @modal).
export default async function SiteLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  const profile = await getProfile();
  const name = profile?.full_name ?? "";

  return (
    <OwnerProvider>
      <div className="site flex min-h-full flex-1 flex-col">
        <SiteHeader name={name} />
        <main className="flex-1">{children}</main>
        <SiteFooter name={name} />
      </div>
      <OwnerBar />
      {modal}
    </OwnerProvider>
  );
}
