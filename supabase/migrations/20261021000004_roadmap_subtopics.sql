-- =============================================================
-- Subtópicos do roadmap: checklist dentro de cada item.
-- [{ "title": "Flexbox", "done": true }, ...]
-- =============================================================

alter table public.roadmap_items
  add column subtopics jsonb not null default '[]'::jsonb,
  add constraint roadmap_items_subtopics_array check (jsonb_typeof(subtopics) = 'array');
