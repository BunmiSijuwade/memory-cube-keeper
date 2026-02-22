
create table cubes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null,
  name        text,
  photos      text[],
  created_at  timestamptz default now()
);

alter table cubes enable row level security;

create policy "Users can view own cubes"
  on cubes for select
  using (auth.uid() = user_id);

create policy "Users can insert own cubes"
  on cubes for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own cubes"
  on cubes for delete
  using (auth.uid() = user_id);
