-- As RPCs listavam as ~50 colunas uma a uma, e cada coluna nova exigia reescrever
-- as duas funcoes. Agora a lista de colunas graváveis sai do catalogo do Postgres
-- e o payload e aplicado por cima da linha existente com jsonb_populate_record --
-- campos ausentes no payload preservam o valor atual, em vez de virar null.

create or replace function public.player_writable_columns()
returns text
language sql
stable
set search_path = ''
as $$
  select string_agg(quote_ident(a.attname), ', ' order by a.attnum)
  from pg_catalog.pg_attribute a
  where a.attrelid = 'public.players'::regclass
    and a.attnum > 0
    and not a.attisdropped
    and a.attname not in ('id', 'created_at', 'edit_token_hash');
$$;

-- Tira do payload tudo que o cliente nao pode escrever e carimba updated_at.
create or replace function public.sanitize_player_payload(p_payload jsonb)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select (coalesce(p_payload, '{}'::jsonb) - 'id' - 'created_at' - 'edit_token_hash')
         || jsonb_build_object('updated_at', now());
$$;

create or replace function public.create_player(p_payload jsonb, p_edit_token text)
returns public.players
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id   uuid;
  v_cols text;
  r      public.players;
begin
  if p_edit_token is null or char_length(p_edit_token) < 24 then
    raise exception 'Token de edicao invalido' using errcode = '22023';
  end if;

  -- linha semente: nasce com os defaults reais da tabela para as ~40 colunas
  -- de atributo, e so os not-null obrigatorios preenchidos na marra
  insert into public.players (
    name, best_position, best_ovr, ovr_by_position, face_stats, edit_token_hash
  ) values (
    'rascunho', 'ST', 1, '{}'::jsonb, '{}'::jsonb, public.hash_edit_token(p_edit_token)
  ) returning id into v_id;

  v_cols := public.player_writable_columns();

  execute format(
    'update public.players set (%1$s) = ('
    || 'select %1$s from jsonb_populate_record('
    || '(select p from public.players p where p.id = $2), $1)'
    || ') where id = $2',
    v_cols
  ) using public.sanitize_player_payload(p_payload), v_id;

  select * into r from public.players where id = v_id;
  r.edit_token_hash := null;
  return r;
end;
$$;

create or replace function public.update_player(p_id uuid, p_payload jsonb, p_edit_token text)
returns public.players
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cols text;
  r      public.players;
begin
  if not exists (
    select 1 from public.players
    where id = p_id and edit_token_hash = public.hash_edit_token(p_edit_token)
  ) then
    raise exception 'Jogador nao encontrado ou token de edicao invalido' using errcode = '42501';
  end if;

  v_cols := public.player_writable_columns();

  execute format(
    'update public.players set (%1$s) = ('
    || 'select %1$s from jsonb_populate_record('
    || '(select p from public.players p where p.id = $2), $1)'
    || ') where id = $2',
    v_cols
  ) using public.sanitize_player_payload(p_payload), p_id;

  select * into r from public.players where id = p_id;
  r.edit_token_hash := null;
  return r;
end;
$$;

revoke all on function public.player_writable_columns() from public, anon, authenticated;
revoke all on function public.sanitize_player_payload(jsonb) from public, anon, authenticated;
revoke all on function public.create_player(jsonb, text) from public;
revoke all on function public.update_player(uuid, jsonb, text) from public;

grant execute on function public.create_player(jsonb, text) to anon, authenticated;
grant execute on function public.update_player(uuid, jsonb, text) to anon, authenticated;
