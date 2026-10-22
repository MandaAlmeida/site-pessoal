# Site pessoal: portfólio + journal estilo Notion

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage) · BlockNote

- **Público:** home (hero, artigos, resumos, roadmap, sobre, experiência), `/journal` com busca/filtros/paginação e `/journal/[slug]` com índice lateral, tempo de leitura e SEO (metadata, Open Graph, JSON-LD, sitemap, RSS).
- **Privado (`/admin`):** árvore de páginas aninhadas com arrastar e soltar, editor de blocos com `/`, autosave, histórico de versões, busca Cmd/Ctrl+K e painéis de perfil, experiências e roadmap.

## Estrutura

```
supabase/
  config.toml                  # Supabase local (cadastro público desligado)
  migrations/
    …_schema.sql               # tabelas, enums, triggers, busca full-text sem acento
    …_rls.sql                  # políticas de Row Level Security
    …_storage.sql              # bucket "media" + políticas
  seed.sql                     # experiências e roadmap de exemplo
src/
  proxy.ts                     # (antigo middleware.ts) protege /admin
  app/
    (site)/                    # site público (ISR)
      page.tsx                 # home
      journal/page.tsx         # lista com busca, tags, tipo e paginação
      journal/[slug]/page.tsx  # leitura do artigo
    admin/                     # área privada
      layout.tsx               # sidebar + Cmd+K
      actions.ts               # Server Actions de páginas, tags, versões, busca
      settings-actions.ts      # perfil, experiências, roadmap
      pages/[id]/page.tsx      # editor
      profile/ experiences/ roadmap/
    login/  auth/callback/  auth/signout/
    sitemap.ts  robots.ts  feed.xml/
  components/
    site/ home/                # UI pública
    blocks/block-renderer.tsx  # JSON do BlockNote → HTML (Server Component + Shiki)
    admin/                     # sidebar, árvore, Cmd+K, formulários
    editor/                    # BlockNote, blocos custom, autosave, versões
  lib/
    supabase/                  # clients (browser, server, público) e tipos do banco
    data/public.ts             # consultas do site público
    blocks/                    # extração de texto, títulos e tempo de leitura
```

## Banco de dados

| Tabela | Para quê |
|---|---|
| `profiles` | uma linha: o dono do site (nome, títulos, bio, fotos, redes, destaque do hero) |
| `pages` | todas as páginas. `parent_id` + `position` formam a árvore; `content` guarda os blocos em JSON; `type` (`article`/`summary`/`note`), `status` (`draft`/`published`), `slug`, `subtitle`, `cover_url`, `icon`, `published_at`; `fts` é a coluna de busca |
| `page_versions` | histórico (automático a cada 10 min de edição, até 50 por página) |
| `tags`, `page_tags` | tags N:N |
| `experiences` | timeline (logo, período, conquistas, fotos) |
| `roadmap_items` | tópicos com status `studying`/`next`/`done` |

**RLS:** qualquer pessoa lê o perfil, as experiências, o roadmap, as tags e **só** as páginas `published` do tipo artigo/resumo. Notas privadas nunca são públicas. Toda escrita (e o upload no Storage) exige `is_owner()`, ou seja, ter linha em `profiles`. O **primeiro** usuário criado no Auth vira o dono automaticamente; os seguintes não ganham perfil.

A autenticação tem três camadas: o `proxy.ts` (checagem rápida), `requireOwner()` em todo layout e Server Action do admin (checa `is_owner()`) e o RLS no banco. O login aceita qualquer e-mail cadastrado no Supabase Auth; o `/admin` só abre para o dono.

## Rodando localmente

Pré-requisitos: Node 20+, Docker e [Supabase CLI](https://supabase.com/docs/guides/cli).

```bash
npm install
supabase start                  # sobe Postgres/Auth/Storage e aplica migrations + seed
cp .env.example .env.local
```

Preencha o `.env.local` com a saída do `supabase start`:

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<Publishable key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Crie seu usuário (o cadastro público fica desligado). Abra o Studio em http://127.0.0.1:54323 → **Authentication → Add user**, com o seu e-mail, uma senha e "Auto confirm" ligado. É com esse e-mail e senha que você entra no `/login`.

```bash
npm run dev
```

Acesse http://localhost:3000/login e entre com e-mail e senha.

Depois do login, preencha **Perfil**, **Experiências** e **Roadmap** no `/admin`. A home mostra "em construção" até existir um perfil.

## Deploy (Supabase Cloud + Vercel)

1. **Supabase:** crie um projeto e aplique o schema:
   ```bash
   supabase login
   supabase link --project-ref <ref-do-projeto>
   supabase db push              # aplica supabase/migrations
   ```
   (O `seed.sql` não roda no `db push`; cadastre seus dados pelo `/admin`.)
2. Em **Authentication → Sign In / Providers**, desligue **Allow new users to sign up** e deixe o provedor **Email** ligado.
3. Em **Authentication → URL Configuration**, defina o **Site URL** como `https://seu-dominio.com` e adicione `https://seu-dominio.com/auth/callback` em **Redirect URLs**.
4. Em **Authentication → Users → Add user**, crie o seu usuário com e-mail e senha (marque "Auto confirm"). Ele precisa ser o **primeiro** usuário do projeto.
5. **Vercel:** importe o repositório e configure as 3 variáveis do `.env.example` (com `NEXT_PUBLIC_SITE_URL` apontando para o domínio final). Depois faça o deploy.

### Primeiro acesso: o perfil não foi criado?

Se já existia outro usuário antes do seu, o trigger não cria o perfil. Rode no SQL Editor:

```sql
insert into public.profiles (id) select id from auth.users where email = 'voce@exemplo.com';
```

## Como funciona

- **ISR:** as páginas públicas usam `export const revalidate = 3600` e são invalidadas na hora (`revalidatePath`) quando você salva uma página publicada, publica, despublica ou edita perfil/experiências/roadmap. O site público usa um client Supabase sem cookies, então continua estático.
- **Editor:** BlockNote com os blocos padrão (títulos, listas, checklist, toggle, citação, código com syntax highlight, tabela, imagem, vídeo, divisor) mais dois customizados, **Callout** e **YouTube** (`src/components/editor/custom-blocks.tsx`). Imagens vão para o bucket `media` do Storage.
- **Renderização pública:** `BlockRenderer` converte o JSON em HTML no servidor, com Shiki para o código. Nenhum JS do editor chega ao leitor.
- **Autosave:** as alterações são agrupadas e salvas ~1s depois da última edição, uma requisição por vez. O indicador mostra "Salvando…/Salvo/erro", e há aviso ao fechar a aba com algo pendente.
- **Busca:** a coluna `fts` usa a configuração `public.pt` (português + `unaccent`), então "distribuido" encontra "distribuído". Ela é usada no `/journal` e no Cmd+K.
- **Slug:** ao publicar sem slug, ele é gerado a partir do título.

## Scripts

| | |
|---|---|
| `npm run dev` | desenvolvimento |
| `npm run build` / `start` | produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | tipos de rota + `tsc` |
