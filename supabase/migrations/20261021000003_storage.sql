-- =============================================================
-- Storage: bucket público "media" para capas, fotos e imagens
-- inseridas no editor. Upload/remoção apenas pelo dono.
-- =============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760, -- 10 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml']
)
on conflict (id) do nothing;

create policy "media: leitura pública"
  on storage.objects for select
  using (bucket_id = 'media');

create policy "media: dono envia"
  on storage.objects for insert
  with check (bucket_id = 'media' and public.is_owner());

create policy "media: dono atualiza"
  on storage.objects for update
  using (bucket_id = 'media' and public.is_owner());

create policy "media: dono remove"
  on storage.objects for delete
  using (bucket_id = 'media' and public.is_owner());
