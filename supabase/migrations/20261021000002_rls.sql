-- =============================================================
-- Row Level Security
-- Leitura pública: perfil, experiências, roadmap, tags e apenas
-- páginas publicadas do tipo artigo/resumo.
-- Escrita: somente o dono (public.is_owner()).
-- =============================================================

alter table public.profiles      enable row level security;
alter table public.pages         enable row level security;
alter table public.page_versions enable row level security;
alter table public.tags          enable row level security;
alter table public.page_tags     enable row level security;
alter table public.experiences   enable row level security;
alter table public.roadmap_items enable row level security;

-- ---------- profiles ----------
create policy "profiles: leitura pública"
  on public.profiles for select
  using (true);

create policy "profiles: dono atualiza"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------- pages ----------
create policy "pages: leitura pública do que está publicado"
  on public.pages for select
  using (
    (status = 'published' and type in ('article', 'summary'))
    or public.is_owner()
  );

create policy "pages: dono cria"
  on public.pages for insert
  with check (public.is_owner() and owner_id = auth.uid());

create policy "pages: dono atualiza"
  on public.pages for update
  using (public.is_owner())
  with check (public.is_owner());

create policy "pages: dono exclui"
  on public.pages for delete
  using (public.is_owner());

-- ---------- page_versions (privado) ----------
create policy "page_versions: só o dono"
  on public.page_versions for all
  using (public.is_owner())
  with check (public.is_owner());

-- ---------- tags ----------
create policy "tags: leitura pública"
  on public.tags for select
  using (true);

create policy "tags: dono escreve"
  on public.tags for all
  using (public.is_owner())
  with check (public.is_owner());

-- ---------- page_tags ----------
-- Visível quando a página também é visível para quem consulta
-- (a subconsulta respeita o RLS de pages).
create policy "page_tags: leitura segue a página"
  on public.page_tags for select
  using (exists (select 1 from public.pages p where p.id = page_id));

create policy "page_tags: dono escreve"
  on public.page_tags for all
  using (public.is_owner())
  with check (public.is_owner());

-- ---------- experiences ----------
create policy "experiences: leitura pública"
  on public.experiences for select
  using (true);

create policy "experiences: dono escreve"
  on public.experiences for all
  using (public.is_owner())
  with check (public.is_owner());

-- ---------- roadmap_items ----------
create policy "roadmap: leitura pública"
  on public.roadmap_items for select
  using (true);

create policy "roadmap: dono escreve"
  on public.roadmap_items for all
  using (public.is_owner())
  with check (public.is_owner());
