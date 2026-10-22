export function SiteFooter({ name }: { name: string }) {
  return (
    <footer className="mt-32 px-4 pb-12 text-center text-sm leading-relaxed text-fg-muted/80">
      <p>Criado por {name || "mim"} usando Next.js e Tailwind CSS.</p>
      <p>© Todos os direitos reservados.</p>
    </footer>
  );
}
