alter table public.players enable row level security;

-- Leitura publica (a coluna edit_token_hash e bloqueada por grant de coluna, abaixo)
create policy "leitura publica de jogadores"
  on public.players for select
  to anon, authenticated
  using (true);

-- Nenhuma policy de insert/update/delete: escrita so acontece pelas RPCs security definer
revoke all on public.players from anon, authenticated;
grant select (
  id, created_at, updated_at, name, club, nation, age, height_cm, weight_kg,
  preferred_foot, weak_foot, skill_moves, international_reputation, is_goalkeeper,
  acceleration, sprint_speed,
  positioning, finishing, shot_power, long_shots, volleys, penalties,
  vision, crossing, free_kick_accuracy, short_passing, long_passing, curve,
  agility, balance, reactions, ball_control, dribbling, composure,
  interceptions, heading_accuracy, defensive_awareness, standing_tackle, sliding_tackle,
  jumping, stamina, strength, aggression,
  gk_diving, gk_handling, gk_kicking, gk_positioning, gk_reflexes,
  best_position, best_ovr, ovr_by_position, face_stats
) on public.players to anon, authenticated;

-- ---------------------------------------------------------------- helpers

create or replace function public.hash_edit_token(p_token text)
returns text
language sql
immutable
set search_path = ''
as $$
  select encode(extensions.digest(p_token, 'sha256'), 'hex');
$$;

-- ---------------------------------------------------------------- create
-- (redefinida em 20260730022842 para incluir gk_speed e potential)

create or replace function public.create_player(p_payload jsonb, p_edit_token text)
returns public.players
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.players;
  r public.players;
begin
  if p_edit_token is null or char_length(p_edit_token) < 24 then
    raise exception 'Token de edicao invalido' using errcode = '22023';
  end if;

  v := jsonb_populate_record(null::public.players, p_payload);

  insert into public.players (
    name, club, nation, age, height_cm, weight_kg, preferred_foot,
    weak_foot, skill_moves, international_reputation, is_goalkeeper,
    acceleration, sprint_speed,
    positioning, finishing, shot_power, long_shots, volleys, penalties,
    vision, crossing, free_kick_accuracy, short_passing, long_passing, curve,
    agility, balance, reactions, ball_control, dribbling, composure,
    interceptions, heading_accuracy, defensive_awareness, standing_tackle, sliding_tackle,
    jumping, stamina, strength, aggression,
    gk_diving, gk_handling, gk_kicking, gk_positioning, gk_reflexes,
    best_position, best_ovr, ovr_by_position, face_stats, edit_token_hash
  ) values (
    v.name, v.club, v.nation, v.age, v.height_cm, v.weight_kg, v.preferred_foot,
    coalesce(v.weak_foot, 3), coalesce(v.skill_moves, 3), coalesce(v.international_reputation, 1),
    coalesce(v.is_goalkeeper, false),
    coalesce(v.acceleration, 50), coalesce(v.sprint_speed, 50),
    coalesce(v.positioning, 50), coalesce(v.finishing, 50), coalesce(v.shot_power, 50),
    coalesce(v.long_shots, 50), coalesce(v.volleys, 50), coalesce(v.penalties, 50),
    coalesce(v.vision, 50), coalesce(v.crossing, 50), coalesce(v.free_kick_accuracy, 50),
    coalesce(v.short_passing, 50), coalesce(v.long_passing, 50), coalesce(v.curve, 50),
    coalesce(v.agility, 50), coalesce(v.balance, 50), coalesce(v.reactions, 50),
    coalesce(v.ball_control, 50), coalesce(v.dribbling, 50), coalesce(v.composure, 50),
    coalesce(v.interceptions, 50), coalesce(v.heading_accuracy, 50), coalesce(v.defensive_awareness, 50),
    coalesce(v.standing_tackle, 50), coalesce(v.sliding_tackle, 50),
    coalesce(v.jumping, 50), coalesce(v.stamina, 50), coalesce(v.strength, 50), coalesce(v.aggression, 50),
    coalesce(v.gk_diving, 50), coalesce(v.gk_handling, 50), coalesce(v.gk_kicking, 50),
    coalesce(v.gk_positioning, 50), coalesce(v.gk_reflexes, 50),
    v.best_position, v.best_ovr, v.ovr_by_position, v.face_stats,
    public.hash_edit_token(p_edit_token)
  ) returning * into r;

  r.edit_token_hash := null;
  return r;
end;
$$;

-- ---------------------------------------------------------------- update
-- (redefinida em 20260730022842 para incluir gk_speed e potential)

create or replace function public.update_player(p_id uuid, p_payload jsonb, p_edit_token text)
returns public.players
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.players;
  r public.players;
begin
  if not exists (
    select 1 from public.players
    where id = p_id and edit_token_hash = public.hash_edit_token(p_edit_token)
  ) then
    raise exception 'Jogador nao encontrado ou token de edicao invalido' using errcode = '42501';
  end if;

  v := jsonb_populate_record(null::public.players, p_payload);

  update public.players set
    updated_at = now(),
    name = coalesce(v.name, name),
    club = v.club, nation = v.nation, age = v.age,
    height_cm = v.height_cm, weight_kg = v.weight_kg, preferred_foot = v.preferred_foot,
    weak_foot = coalesce(v.weak_foot, weak_foot),
    skill_moves = coalesce(v.skill_moves, skill_moves),
    international_reputation = coalesce(v.international_reputation, international_reputation),
    is_goalkeeper = coalesce(v.is_goalkeeper, is_goalkeeper),
    acceleration = coalesce(v.acceleration, acceleration),
    sprint_speed = coalesce(v.sprint_speed, sprint_speed),
    positioning = coalesce(v.positioning, positioning),
    finishing = coalesce(v.finishing, finishing),
    shot_power = coalesce(v.shot_power, shot_power),
    long_shots = coalesce(v.long_shots, long_shots),
    volleys = coalesce(v.volleys, volleys),
    penalties = coalesce(v.penalties, penalties),
    vision = coalesce(v.vision, vision),
    crossing = coalesce(v.crossing, crossing),
    free_kick_accuracy = coalesce(v.free_kick_accuracy, free_kick_accuracy),
    short_passing = coalesce(v.short_passing, short_passing),
    long_passing = coalesce(v.long_passing, long_passing),
    curve = coalesce(v.curve, curve),
    agility = coalesce(v.agility, agility),
    balance = coalesce(v.balance, balance),
    reactions = coalesce(v.reactions, reactions),
    ball_control = coalesce(v.ball_control, ball_control),
    dribbling = coalesce(v.dribbling, dribbling),
    composure = coalesce(v.composure, composure),
    interceptions = coalesce(v.interceptions, interceptions),
    heading_accuracy = coalesce(v.heading_accuracy, heading_accuracy),
    defensive_awareness = coalesce(v.defensive_awareness, defensive_awareness),
    standing_tackle = coalesce(v.standing_tackle, standing_tackle),
    sliding_tackle = coalesce(v.sliding_tackle, sliding_tackle),
    jumping = coalesce(v.jumping, jumping),
    stamina = coalesce(v.stamina, stamina),
    strength = coalesce(v.strength, strength),
    aggression = coalesce(v.aggression, aggression),
    gk_diving = coalesce(v.gk_diving, gk_diving),
    gk_handling = coalesce(v.gk_handling, gk_handling),
    gk_kicking = coalesce(v.gk_kicking, gk_kicking),
    gk_positioning = coalesce(v.gk_positioning, gk_positioning),
    gk_reflexes = coalesce(v.gk_reflexes, gk_reflexes),
    best_position = coalesce(v.best_position, best_position),
    best_ovr = coalesce(v.best_ovr, best_ovr),
    ovr_by_position = coalesce(v.ovr_by_position, ovr_by_position),
    face_stats = coalesce(v.face_stats, face_stats)
  where id = p_id
  returning * into r;

  r.edit_token_hash := null;
  return r;
end;
$$;

-- ---------------------------------------------------------------- delete

create or replace function public.delete_player(p_id uuid, p_edit_token text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  delete from public.players
  where id = p_id and edit_token_hash = public.hash_edit_token(p_edit_token);
  get diagnostics n = row_count;
  if n = 0 then
    raise exception 'Jogador nao encontrado ou token de edicao invalido' using errcode = '42501';
  end if;
  return true;
end;
$$;

-- ---------------------------------------------------------------- grants

revoke all on function public.hash_edit_token(text) from public, anon, authenticated;
revoke all on function public.create_player(jsonb, text) from public;
revoke all on function public.update_player(uuid, jsonb, text) from public;
revoke all on function public.delete_player(uuid, text) from public;

grant execute on function public.create_player(jsonb, text) to anon, authenticated;
grant execute on function public.update_player(uuid, jsonb, text) to anon, authenticated;
grant execute on function public.delete_player(uuid, text) to anon, authenticated;
