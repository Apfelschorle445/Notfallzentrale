create type public.app_role as enum ('einsatzkraft', 'leitstelle', 'admin');

create table public.ranks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text check (category in ('feuerwehr', 'rettungsdienst', 'polizei')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  roblox_name text not null unique,
  discord_name text,
  rank_id uuid references public.ranks(id) on delete set null,
  category text not null default 'feuerwehr'
    check (category in ('feuerwehr', 'rettungsdienst', 'polizei')),
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null default 'einsatzkraft',
  created_at timestamptz not null default now()
);

create table public.map_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('wache', 'krankenhaus', 'poi')),
  category text check (category in ('feuerwehr', 'rettungsdienst', 'polizei')),
  x double precision not null check (x between 0 and 100),
  y double precision not null check (y between 0 and 100),
  created_at timestamptz not null default now()
);

create table public.map_nodes (
  id uuid primary key default gen_random_uuid(),
  x double precision not null check (x between 0 and 100),
  y double precision not null check (y between 0 and 100),
  created_at timestamptz not null default now()
);

create table public.map_edges (
  id uuid primary key default gen_random_uuid(),
  node_a uuid not null references public.map_nodes(id) on delete cascade,
  node_b uuid not null references public.map_nodes(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (node_a <> node_b)
);

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  incident_no bigint generated always as identity unique,
  keyword text not null,
  category text not null check (category in ('feuerwehr', 'rettungsdienst', 'polizei')),
  priority integer not null default 2 check (priority between 1 and 3),
  status text not null default 'offen' check (status in ('offen', 'laufend', 'abgeschlossen')),
  description text,
  location_label text,
  caller text,
  x double precision not null check (x between 0 and 100),
  y double precision not null check (y between 0 and 100),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  closed_by uuid references auth.users(id) on delete set null,
  report text not null default '',
  report_author uuid references auth.users(id) on delete set null,
  report_updated_at timestamptz
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  callsign text not null unique,
  vehicle_type text not null,
  category text not null check (category in ('feuerwehr', 'rettungsdienst', 'polizei')),
  station_id uuid references public.map_locations(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null,
  status integer not null default 2 check (status between 0 and 9),
  status_changed_at timestamptz not null default now(),
  current_incident_id uuid references public.incidents(id) on delete set null,
  pos_x double precision check (pos_x between 0 and 100),
  pos_y double precision check (pos_y between 0 and 100),
  target_x double precision check (target_x between 0 and 100),
  target_y double precision check (target_y between 0 and 100),
  target_label text,
  route jsonb,
  route_started_at timestamptz,
  route_duration_s integer check (route_duration_s is null or route_duration_s >= 0),
  notes text,
  crew_count integer not null default 1 check (crew_count >= 0),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.incident_vehicles (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  acknowledged_at timestamptz,
  unique (incident_id, vehicle_id)
);

create table public.incident_log (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  incident_id uuid references public.incidents(id) on delete set null,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  kind text not null default 'info',
  created_at timestamptz not null default now()
);

create table public.pager_messages (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  incident_id uuid references public.incidents(id) on delete set null,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index vehicles_owner_id_idx on public.vehicles(owner_id);
create index vehicles_current_incident_id_idx on public.vehicles(current_incident_id);
create index incidents_created_at_idx on public.incidents(created_at desc);
create index incident_vehicles_vehicle_id_idx on public.incident_vehicles(vehicle_id);
create index incident_log_incident_created_at_idx on public.incident_log(incident_id, created_at);
create index pager_messages_recipient_created_at_idx on public.pager_messages(recipient_id, created_at desc);

create function public.has_role(required_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = required_role
  );
$$;

create function public.is_dispatcher()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_role('leitstelle') or public.has_role('admin');
$$;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_category text := new.raw_user_meta_data ->> 'category';
  selected_rank text := nullif(new.raw_user_meta_data ->> 'rank_id', '');
begin
  if selected_category is null
    or selected_category not in ('feuerwehr', 'rettungsdienst', 'polizei') then
    selected_category := 'feuerwehr';
  end if;

  insert into public.profiles (id, roblox_name, discord_name, rank_id, category)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'roblox_name'), ''), split_part(new.email, '@', 1)),
    nullif(trim(new.raw_user_meta_data ->> 'discord_name'), ''),
    selected_rank::uuid,
    selected_category
  );

  insert into public.user_roles (user_id, role)
  values (new.id, 'einsatzkraft')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.ranks enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.map_locations enable row level security;
alter table public.map_nodes enable row level security;
alter table public.map_edges enable row level security;
alter table public.incidents enable row level security;
alter table public.vehicles enable row level security;
alter table public.incident_vehicles enable row level security;
alter table public.incident_log enable row level security;
alter table public.pager_messages enable row level security;

create policy "ranks are readable for registration"
  on public.ranks for select to anon, authenticated using (true);
create policy "admins manage ranks"
  on public.ranks for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));

create policy "authenticated users can read profiles"
  on public.profiles for select to authenticated using (true);
create policy "admins update profiles"
  on public.profiles for update to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));

create policy "users read own role and admins read all roles"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role('admin'));

create policy "authenticated users read map locations"
  on public.map_locations for select to authenticated using (true);
create policy "dispatchers manage map locations"
  on public.map_locations for all to authenticated
  using (public.is_dispatcher()) with check (public.is_dispatcher());

create policy "authenticated users read map nodes"
  on public.map_nodes for select to authenticated using (true);
create policy "dispatchers manage map nodes"
  on public.map_nodes for all to authenticated
  using (public.is_dispatcher()) with check (public.is_dispatcher());

create policy "authenticated users read map edges"
  on public.map_edges for select to authenticated using (true);
create policy "dispatchers manage map edges"
  on public.map_edges for all to authenticated
  using (public.is_dispatcher()) with check (public.is_dispatcher());

create policy "authenticated users read incidents"
  on public.incidents for select to authenticated using (true);
create policy "dispatchers create incidents"
  on public.incidents for insert to authenticated
  with check (public.is_dispatcher() and created_by = (select auth.uid()));
create policy "dispatchers update incidents"
  on public.incidents for update to authenticated
  using (public.is_dispatcher()) with check (public.is_dispatcher());
create policy "dispatchers delete incidents"
  on public.incidents for delete to authenticated
  using (public.is_dispatcher());

create policy "authenticated users read vehicles"
  on public.vehicles for select to authenticated using (true);
create policy "users create their own vehicles and dispatchers create vehicles"
  on public.vehicles for insert to authenticated
  with check (
    (public.is_dispatcher() and created_by = (select auth.uid()))
    or (created_by = (select auth.uid()) and owner_id = (select auth.uid()))
  );
create policy "owners and dispatchers update vehicles"
  on public.vehicles for update to authenticated
  using (public.is_dispatcher() or owner_id = (select auth.uid()))
  with check (public.is_dispatcher() or owner_id = (select auth.uid()));
create policy "owners and dispatchers delete vehicles"
  on public.vehicles for delete to authenticated
  using (public.is_dispatcher() or owner_id = (select auth.uid()));

create policy "authenticated users read incident assignments"
  on public.incident_vehicles for select to authenticated using (true);
create policy "dispatchers assign vehicles"
  on public.incident_vehicles for insert to authenticated
  with check (public.is_dispatcher());
create policy "vehicle owners and dispatchers update assignment acknowledgements"
  on public.incident_vehicles for update to authenticated
  using (
    public.is_dispatcher()
    or exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.owner_id = (select auth.uid())
    )
  )
  with check (
    public.is_dispatcher()
    or exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.owner_id = (select auth.uid())
    )
  );
create policy "dispatchers remove incident assignments"
  on public.incident_vehicles for delete to authenticated
  using (public.is_dispatcher());

create policy "authenticated users read incident log"
  on public.incident_log for select to authenticated using (true);
create policy "users create own log entries"
  on public.incident_log for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "users read own pager messages"
  on public.pager_messages for select to authenticated
  using (recipient_id = (select auth.uid()));
create policy "dispatchers send pager messages"
  on public.pager_messages for insert to authenticated
  with check (public.is_dispatcher());
create policy "users acknowledge own pager messages"
  on public.pager_messages for update to authenticated
  using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));

grant usage on schema public to anon, authenticated;
grant select on public.ranks to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.has_role(public.app_role) to authenticated;
grant execute on function public.is_dispatcher() to authenticated;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'ranks', 'profiles', 'user_roles', 'map_locations', 'map_nodes',
    'map_edges', 'incidents', 'vehicles', 'incident_vehicles',
    'incident_log', 'pager_messages'
  ]
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end;
$$;
