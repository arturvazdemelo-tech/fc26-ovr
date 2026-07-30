create extension if not exists pgcrypto with schema extensions;

create table public.players (
  id                        uuid primary key default gen_random_uuid(),
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now(),

  -- identificacao
  name                      text not null check (char_length(trim(name)) between 1 and 60),
  club                      text check (char_length(club) <= 60),
  nation                    text check (char_length(nation) <= 60),
  age                       smallint check (age between 15 and 50),
  height_cm                 smallint check (height_cm between 140 and 220),
  weight_kg                 smallint check (weight_kg between 40 and 130),
  preferred_foot            text check (preferred_foot in ('Direito','Esquerdo')),
  weak_foot                 smallint not null default 3 check (weak_foot between 1 and 5),
  skill_moves               smallint not null default 3 check (skill_moves between 1 and 5),
  international_reputation  smallint not null default 1 check (international_reputation between 1 and 5),
  is_goalkeeper             boolean not null default false,

  -- PACE
  acceleration              smallint not null default 50 check (acceleration between 1 and 99),
  sprint_speed              smallint not null default 50 check (sprint_speed between 1 and 99),
  -- SHOOTING
  positioning               smallint not null default 50 check (positioning between 1 and 99),
  finishing                 smallint not null default 50 check (finishing between 1 and 99),
  shot_power                smallint not null default 50 check (shot_power between 1 and 99),
  long_shots                smallint not null default 50 check (long_shots between 1 and 99),
  volleys                   smallint not null default 50 check (volleys between 1 and 99),
  penalties                 smallint not null default 50 check (penalties between 1 and 99),
  -- PASSING
  vision                    smallint not null default 50 check (vision between 1 and 99),
  crossing                  smallint not null default 50 check (crossing between 1 and 99),
  free_kick_accuracy        smallint not null default 50 check (free_kick_accuracy between 1 and 99),
  short_passing             smallint not null default 50 check (short_passing between 1 and 99),
  long_passing              smallint not null default 50 check (long_passing between 1 and 99),
  curve                     smallint not null default 50 check (curve between 1 and 99),
  -- DRIBBLING
  agility                   smallint not null default 50 check (agility between 1 and 99),
  balance                   smallint not null default 50 check (balance between 1 and 99),
  reactions                 smallint not null default 50 check (reactions between 1 and 99),
  ball_control              smallint not null default 50 check (ball_control between 1 and 99),
  dribbling                 smallint not null default 50 check (dribbling between 1 and 99),
  composure                 smallint not null default 50 check (composure between 1 and 99),
  -- DEFENDING
  interceptions             smallint not null default 50 check (interceptions between 1 and 99),
  heading_accuracy          smallint not null default 50 check (heading_accuracy between 1 and 99),
  defensive_awareness       smallint not null default 50 check (defensive_awareness between 1 and 99),
  standing_tackle           smallint not null default 50 check (standing_tackle between 1 and 99),
  sliding_tackle            smallint not null default 50 check (sliding_tackle between 1 and 99),
  -- PHYSICALITY
  jumping                   smallint not null default 50 check (jumping between 1 and 99),
  stamina                   smallint not null default 50 check (stamina between 1 and 99),
  strength                  smallint not null default 50 check (strength between 1 and 99),
  aggression                smallint not null default 50 check (aggression between 1 and 99),
  -- GOLEIRO
  gk_diving                 smallint not null default 50 check (gk_diving between 1 and 99),
  gk_handling               smallint not null default 50 check (gk_handling between 1 and 99),
  gk_kicking                smallint not null default 50 check (gk_kicking between 1 and 99),
  gk_positioning            smallint not null default 50 check (gk_positioning between 1 and 99),
  gk_reflexes               smallint not null default 50 check (gk_reflexes between 1 and 99),

  -- resultados calculados (fonte da verdade = engine TypeScript, cacheado aqui p/ ranking)
  best_position             text not null,
  best_ovr                  smallint not null check (best_ovr between 1 and 99),
  ovr_by_position           jsonb not null,
  face_stats                jsonb not null,

  -- controle de edicao sem login
  edit_token_hash           text not null
);

create index players_best_ovr_idx  on public.players (best_ovr desc, created_at desc);
create index players_created_idx   on public.players (created_at desc);
create index players_position_idx  on public.players (best_position);
create index players_name_idx      on public.players (lower(name));

comment on table public.players is 'Jogadores criados no calculador de OVR do FC 26. Escrita apenas via RPCs security definer.';
comment on column public.players.edit_token_hash is 'sha256 do token de edicao. Nunca exposto ao cliente (column-level grant).';
