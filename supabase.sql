create table public.players (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null unique references auth.users (id) on delete cascade,
    name text not null unique check (char_length(btrim(name)) between 1 and 30),
    highest_score integer not null default 0 check (highest_score >= 0),
    created_at timestamptz not null default now()
);

alter table public.players enable row level security;

grant select, insert, update on public.players to authenticated;

create policy "Players are readable by authenticated users"
    on public.players
    for select
    to authenticated
    using (true);

create policy "Players can create their own profile"
    on public.players
    for insert
    to authenticated
    with check (auth.uid() = user_id);

create policy "Players can update their own profile"
    on public.players
    for update
    to authenticated
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);
