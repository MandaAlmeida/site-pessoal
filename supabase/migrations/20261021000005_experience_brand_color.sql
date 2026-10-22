-- =============================================================
-- Cor da marca de cada empresa (ex.: "#0074ff"), usada no nome
-- da empresa no hero e na timeline de experiência.
-- =============================================================

alter table public.experiences
  add column brand_color text,
  add constraint experiences_brand_color_hex check (brand_color is null or brand_color ~ '^#[0-9a-fA-F]{6}$');
