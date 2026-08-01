-- Bucket publico para as fotos das cartas.
-- Limite de 1 MB por arquivo: o cliente ja redimensiona antes de enviar,
-- entao isso serve de trava contra upload abusivo.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'player-photos',
  'player-photos',
  true,
  1048576,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "fotos de jogador sao publicas"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'player-photos');

-- Envio publico (o app nao tem login; a trava e o limite de tamanho e mime do bucket)
create policy "qualquer um pode enviar foto de jogador"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'player-photos');

create policy "qualquer um pode substituir foto de jogador"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'player-photos')
  with check (bucket_id = 'player-photos');
