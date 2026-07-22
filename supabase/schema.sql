-- CRIKIPEDIA schema — Ringmer Cricket Club
-- Run this in the Supabase SQL editor for a new project.

create extension if not exists "uuid-ossp";

-- Players: every member of the club
create table players (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  nickname text,
  role text check (role in ('batter','bowler','allrounder','wicketkeeper')) default 'allrounder',
  avatar_url text,
  bio text,
  created_at timestamptz default now()
);

-- Matches: one row per fixture
create table matches (
  id uuid primary key default uuid_generate_v4(),
  opponent text not null,
  venue text,
  match_date date not null,
  result text, -- e.g. "Won by 24 runs"
  created_at timestamptz default now()
);

-- Moments: the heart of the app — a tagged photo + what happened
create table moments (
  id uuid primary key default uuid_generate_v4(),
  match_id uuid references matches(id) on delete cascade,
  photo_url text not null,
  moment_type text check (
    moment_type in ('six','four','wicket','catch','run_out','appeal','fifty','century','duck','funny','other')
  ) not null,
  caption text,
  stat_value int, -- runs scored, wickets taken, etc. context-dependent on moment_type
  uploaded_by text, -- free-text name, since this is an open club tool
  created_at timestamptz default now()
);

-- Many-to-many: a moment can involve more than one player (run out, catch off a bowler, etc.)
create table moment_players (
  moment_id uuid references moments(id) on delete cascade,
  player_id uuid references players(id) on delete cascade,
  player_role text, -- 'batter', 'bowler', 'fielder', 'catcher', etc — who they were in this moment
  primary key (moment_id, player_id)
);

-- Sledges: optional fun banter log, opt-in and light-touch
create table sledges (
  id uuid primary key default uuid_generate_v4(),
  match_id uuid references matches(id) on delete cascade,
  said_by uuid references players(id),
  line text not null,
  votes int default 0,
  created_at timestamptz default now()
);

-- A view that turns moments into a simple season leaderboard
create view season_stats as
select
  p.id as player_id,
  p.name,
  coalesce(sum(case when m.moment_type in ('six') then 1 else 0 end), 0) as sixes,
  coalesce(sum(case when m.moment_type in ('four') then 1 else 0 end), 0) as fours,
  coalesce(sum(case when m.moment_type = 'wicket' then 1 else 0 end), 0) as wickets,
  coalesce(sum(case when m.moment_type = 'catch' then 1 else 0 end), 0) as catches,
  coalesce(sum(case when m.moment_type in ('fifty','century') and mp.player_role = 'batter' then m.stat_value else 0 end), 0) as milestone_runs,
  count(distinct m.id) as total_moments
from players p
left join moment_players mp on mp.player_id = p.id
left join moments m on m.id = mp.moment_id
group by p.id, p.name;

-- Open access policies — club tool, anyone with the link can view and contribute.
-- Tighten these later if you add real auth.
alter table players enable row level security;
alter table matches enable row level security;
alter table moments enable row level security;
alter table moment_players enable row level security;
alter table sledges enable row level security;

create policy "public read players" on players for select using (true);
create policy "public write players" on players for insert with check (true);
create policy "public update players" on players for update using (true);

create policy "public read matches" on matches for select using (true);
create policy "public write matches" on matches for insert with check (true);

create policy "public read moments" on moments for select using (true);
create policy "public write moments" on moments for insert with check (true);

create policy "public read moment_players" on moment_players for select using (true);
create policy "public write moment_players" on moment_players for insert with check (true);

create policy "public read sledges" on sledges for select using (true);
create policy "public write sledges" on sledges for insert with check (true);
create policy "public update sledges" on sledges for update using (true);

-- Storage bucket for match photos — create this in Supabase Storage UI too:
-- bucket name: "moment-photos", public read enabled.
