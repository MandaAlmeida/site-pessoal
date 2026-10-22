import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-32 text-center">
      <p className="text-6xl">🧭</p>
      <h1 className="mt-4 font-display text-3xl font-semibold">Página não encontrada</h1>
      <p className="mt-2 text-fg-muted">O link pode ter mudado ou o conteúdo ainda não foi publicado.</p>
      <Link href="/" className="mt-8 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition hover:opacity-90">
        Voltar para o início
      </Link>
    </div>
  );
}
