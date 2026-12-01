-- Escoba 15 (ADR-06): perfiles, progreso, ranking, semillas de corrida y partidas online.
-- Cada tabla con su política (Security Policy). Lo que el navegador no puede tocar no tiene política.

-- ---- Perfil y progreso (account) ------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  nickname text not null check (nickname ~ '^[A-Za-z0-9_]{3,16}$'),
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index profiles_nickname_unique on public.profiles (lower(nickname));
alter table public.profiles enable row level security;
create policy "profiles: own read" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profiles: own insert" on public.profiles for insert to authenticated with check (auth.uid() = id and deleted_at is null);
create policy "profiles: own update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
revoke update on public.profiles from authenticated;
grant update (name, nickname) on public.profiles to authenticated;

create table public.progress (
  player_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
create policy "progress: own read" on public.progress for select to authenticated using (auth.uid() = player_id);
create policy "progress: own insert" on public.progress for insert to authenticated with check (auth.uid() = player_id);
create policy "progress: own update" on public.progress for update to authenticated using (auth.uid() = player_id) with check (auth.uid() = player_id);

-- Si un apodo está libre, sin mostrar de quién es el que está tomado (FR-ACC-02).
create function public.nickname_available(candidate text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from profiles where lower(nickname) = lower(candidate) and id <> coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'));
$$;
grant execute on function public.nickname_available(text) to anon, authenticated;

-- Borrar la cuenta: queda deleted 30 días, fuera del ranking y del online (FR-ACC-06).
create function public.delete_account(confirm text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update profiles set deleted_at = now() where id = auth.uid() and nickname = confirm and deleted_at is null;
  if not found then raise exception 'CONFIRMATION_MISMATCH'; end if;
  delete from match_queue where player_id = auth.uid();
end $$;
grant execute on function public.delete_account(text) to authenticated;

-- Volver dentro de los 30 días (FR-ACC-06.AC2).
create function public.restore_account() returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update profiles set deleted_at = null where id = auth.uid() and deleted_at > now() - interval '30 days';
  return found;
end $$;
grant execute on function public.restore_account() to authenticated;

-- A los 30 días: se borra el usuario, y con él mail, perfil y progreso; sus puntajes quedan sin jugador (FR-ACC-07).
create function public.erase_deleted_accounts() returns integer
language plpgsql security definer set search_path = public, auth as $$
declare n integer;
begin
  with gone as (delete from auth.users where id in (select id from public.profiles where deleted_at < now() - interval '30 days') returning 1)
  select count(*) into n from gone;
  return n;
end $$;
revoke execute on function public.erase_deleted_accounts() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.schedule('escoba15-erase-deleted', '15 6 * * *', 'select public.erase_deleted_accounts()');

-- ---- Ranking (ranking) ---------------------------------------------------------------------

create table public.ranking_entries (
  id bigserial primary key,
  player_id uuid references auth.users (id) on delete set null,
  board text not null check (board ~ '^(daily|weekly):\d{4}-\d{2}-\d{2}$'),
  score integer not null check (score >= 0),
  achieved_at timestamptz not null default now(),
  unique (player_id, board)
);
create index ranking_entries_board on public.ranking_entries (board, score desc);
alter table public.ranking_entries enable row level security;

-- Los 50 primeros de una tabla y la fila propia: apodo y puntaje, nada más (FR-RNK-03, FR-RNK-04).
create function public.get_board(board_id text)
returns table (rank bigint, nickname text, score integer, mine boolean)
language sql stable security definer set search_path = public as $$
  with visible as (
    select e.player_id, e.score, e.achieved_at, p.nickname
    from ranking_entries e left join profiles p on p.id = e.player_id
    where e.board = board_id and (e.player_id is null or p.deleted_at is null)
  ), ranked as (
    select rank() over (order by score desc, achieved_at) as rank, nickname, score, player_id = auth.uid() as mine from visible
  )
  select rank, nickname, score, coalesce(mine, false) from ranked where rank <= 50 or mine order by rank;
$$;
grant execute on function public.get_board(text) to anon, authenticated;

create table public.run_seeds (
  seed text primary key,
  player_id uuid not null references auth.users (id) on delete cascade,
  issued_at timestamptz not null default now(),
  used boolean not null default false
);
alter table public.run_seeds enable row level security;

-- ---- Partidas online (versus) --------------------------------------------------------------

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  mode text not null check (mode in ('classic', 'charms')),
  host uuid not null references auth.users (id) on delete cascade,
  guest uuid references auth.users (id) on delete set null,
  host_name text not null,
  guest_name text,
  status text not null default 'waiting_for_opponent' check (status in ('waiting_for_opponent', 'playing', 'finished', 'abandoned')),
  version integer not null default 0,
  score_host integer not null default 0,
  score_guest integer not null default 0,
  winner text check (winner in ('host', 'guest', 'draw')),
  host_seen timestamptz not null default now(),
  guest_seen timestamptz,
  created_at timestamptz not null default now()
);
alter table public.matches enable row level security;
create policy "matches: players read" on public.matches for select to authenticated using (auth.uid() = host or auth.uid() = guest);
alter publication supabase_realtime add table public.matches;

create table public.match_states (
  match_id uuid primary key references public.matches (id) on delete cascade,
  state jsonb not null
);
alter table public.match_states enable row level security;

create table public.invitations (
  code text primary key check (code ~ '^[A-Z2-9]{6}$'),
  match_id uuid not null references public.matches (id) on delete cascade,
  expires_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'expired'))
);
alter table public.invitations enable row level security;

create table public.match_queue (
  player_id uuid primary key references auth.users (id) on delete cascade,
  mode text not null check (mode in ('classic', 'charms')),
  name text not null,
  match_id uuid references public.matches (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.match_queue enable row level security;
