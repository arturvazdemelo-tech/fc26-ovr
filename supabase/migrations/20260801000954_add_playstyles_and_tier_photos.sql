-- PlayStyles: ate 5 normais e ate 2 "+", guardados como ids em camelCase.
alter table public.players
  add column playstyles       text[] not null default '{}',
  add column playstyles_plus  text[] not null default '{}';

alter table public.players
  add constraint players_playstyles_limit
    check (coalesce(array_length(playstyles, 1), 0) <= 5),
  add constraint players_playstyles_plus_limit
    check (coalesce(array_length(playstyles_plus, 1), 0) <= 2);

-- Uma foto por tier de carta. Guarda a URL publica no Storage; null = placeholder.
alter table public.players
  add column photo_bronze text check (char_length(photo_bronze) <= 500),
  add column photo_silver text check (char_length(photo_silver) <= 500),
  add column photo_gold   text check (char_length(photo_gold)   <= 500),
  add column photo_icon   text check (char_length(photo_icon)   <= 500);

grant select (
  playstyles, playstyles_plus,
  photo_bronze, photo_silver, photo_gold, photo_icon
) on public.players to anon, authenticated;
