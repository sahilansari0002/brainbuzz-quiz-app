create table public.user_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 name text not null check (char_length(btrim(name)) between 1 and 80),
 age smallint not null check(age between 7 and 100),
 age_group text generated always as (case when age<=12 then 'kids' when age<=19 then 'teens' else 'adults' end) stored,
 highest_level integer not null default 1 check(highest_level between 1 and 226),
 total_score integer not null default 0 check(total_score>=0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.user_progress enable row level security;
revoke all on public.user_progress from anon, authenticated, public;
grant select on public.user_progress to authenticated;
grant insert(user_id,name,age) on public.user_progress to authenticated;
grant update(highest_level,total_score,updated_at) on public.user_progress to authenticated;
create policy own_read on public.user_progress for select to authenticated using ((select auth.uid())=user_id);
create policy own_create on public.user_progress for insert to authenticated with check ((select auth.uid())=user_id);
create policy own_progress on public.user_progress for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
