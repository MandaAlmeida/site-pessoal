-- =============================================================
-- Schema principal: perfil, páginas (árvore estilo Notion), tags,
-- experiências e roadmap de estudos.
-- =============================================================

create extension if not exists "pgcrypto";
create extension if not exists "unaccent" with schema extensions;

-- Busca em português ignorando acentos ("distribuído" = "distribuido").
create text search configuration public.pt (copy = pg_catalog.portuguese);
alter text search configuration public.pt
  alter mapping for hword, hword_part, word with extensions.unaccent, portuguese_stem;

-- ---------- Enums ----------
create type public.page_type as enum ('article', 'summary', 'note');
create type public.page_status as enum ('draft', 'published');
create type public.roadmap_status as enum ('studying', 'done', 'next');

-- ---------- updated_at helper ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- profiles ----------
-- Uma única linha: o dono do site. Criada automaticamente no primeiro login.
create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  full_name       text not null default '',
  greeting        text not null default 'Oi! Eu sou',
  title           text not null default '',
  headline        text not null default '',
  bio             text not null default '',
  about           text not null default '',
  location        text,
  avatar_url      text,
  about_photo_url text,
  -- [{ "platform": "github", "url": "https://github.com/..." }]
  socials         jsonb not null default '[]'::jsonb,
  -- { "label": "Último vídeo", "title": "...", "description": "...", "url": "...", "thumbnail_url": "..." }
  featured        jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- O dono é qualquer usuário autenticado que tenha linha em profiles.
create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid());
$$;

-- Primeiro usuário criado em auth.users vira o dono. Os seguintes são ignorados.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles) then
    insert into public.profiles (id, full_name)
    values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- pages ----------
create table public.pages (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  parent_id       uuid references public.pages (id) on delete cascade,
  position        integer not null default 0,
  title           text not null default '',
  icon            text,
  cover_url       text,
  -- Documento do BlockNote (array de blocos)
  content         jsonb not null default '[]'::jsonb,
  -- Texto puro extraído dos blocos, usado na busca
  plain_text      text not null default '',
  type            public.page_type not null default 'note',
  status          public.page_status not null default 'draft',
  slug            text unique,
  subtitle        text,
  published_at    timestamptz,
  reading_minutes integer not null default 1,
  fts             tsvector generated always as (
    setweight(to_tsvector('public.pt', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('public.pt', coalesce(subtitle, '')), 'B') ||
    setweight(to_tsvector('public.pt', coalesce(plain_text, '')), 'C')
  ) stored,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint pages_slug_format check (slug is null or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint pages_published_needs_slug check (status = 'draft' or slug is not null),
  constraint pages_no_self_parent check (parent_id is null or parent_id <> id)
);

create index pages_parent_position_idx on public.pages (parent_id, position);
create index pages_public_idx on public.pages (status, type, published_at desc);
create index pages_fts_idx on public.pages using gin (fts);

create trigger pages_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();

-- Preenche published_at automaticamente na primeira publicação.
create or replace function public.set_published_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

create trigger pages_published_at
  before insert or update of status on public.pages
  for each row execute function public.set_published_at();

-- ---------- page_versions (histórico simples) ----------
create table public.page_versions (
  id         uuid primary key default gen_random_uuid(),
  page_id    uuid not null references public.pages (id) on delete cascade,
  title      text not null default '',
  content    jsonb not null,
  created_at timestamptz not null default now()
);

create index page_versions_page_idx on public.page_versions (page_id, created_at desc);

-- ---------- tags ----------
create table public.tags (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  slug       text not null unique,
  created_at timestamptz not null default now()
);

create table public.page_tags (
  page_id uuid not null references public.pages (id) on delete cascade,
  tag_id  uuid not null references public.tags (id) on delete cascade,
  primary key (page_id, tag_id)
);

create index page_tags_tag_idx on public.page_tags (tag_id);

-- ---------- experiences ----------
create table public.experiences (
  id           uuid primary key default gen_random_uuid(),
  company      text not null,
  role         text not null,
  location     text,
  company_url  text,
  logo_url     text,
  start_date   date not null,
  end_date     date,
  description  text,
  achievements text[] not null default '{}',
  photos       text[] not null default '{}',
  position     integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger experiences_updated_at
  before update on public.experiences
  for each row execute function public.set_updated_at();

-- ---------- roadmap_items ----------
create table public.roadmap_items (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  category    text,
  emoji       text,
  status      public.roadmap_status not null default 'next',
  position    integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger roadmap_items_updated_at
  before update on public.roadmap_items
  for each row execute function public.set_updated_at();
