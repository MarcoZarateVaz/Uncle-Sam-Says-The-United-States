-- Uncle Sam Says · cuentas opcionales y sincronización (Fase 7, parte 1; ADR-031).
-- Ejecutar UNA vez en Supabase → SQL Editor. Es idempotente.
-- Cada persona solo ve y modifica sus propias filas (Row Level Security).

create table if not exists public.user_rows (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  table_name text        not null,
  row_key    text        not null,
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, table_name, row_key),
  -- Solo tablas de estudio permitidas: nunca audio, transcripciones ni reportes.
  constraint user_rows_table_allowed check (table_name in (
    'profiles', 'locationProfiles', 'userProgress', 'lessonAttempts', 'exerciseAttempts', 'studyDays',
    'xpLedger', 'coinLedger', 'inventoryLedger', 'streakProtections', 'chests', 'userQuests',
    'userAchievements', 'vocabulary', 'questionStats', 'simulations', 'practiceRuns'
  )),
  constraint user_rows_size check (pg_column_size(data) < 262144)
);

create index if not exists user_rows_pull_idx on public.user_rows (user_id, updated_at);

alter table public.user_rows enable row level security;

drop policy if exists "user_rows_select_own" on public.user_rows;
create policy "user_rows_select_own" on public.user_rows for select using (user_id = auth.uid());
drop policy if exists "user_rows_insert_own" on public.user_rows;
create policy "user_rows_insert_own" on public.user_rows for insert with check (user_id = auth.uid());
drop policy if exists "user_rows_update_own" on public.user_rows;
create policy "user_rows_update_own" on public.user_rows for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "user_rows_delete_own" on public.user_rows;
create policy "user_rows_delete_own" on public.user_rows for delete using (user_id = auth.uid());

-- Sello de tiempo del servidor: el cliente no puede falsearlo.
create or replace function public.user_rows_touch() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  new.user_id := coalesce(new.user_id, auth.uid());
  return new;
end $$;
drop trigger if exists user_rows_touch on public.user_rows;
create trigger user_rows_touch before insert or update on public.user_rows
  for each row execute function public.user_rows_touch();

-- Borrar la cuenta: elimina al usuario y, en cascada, todas sus filas. Solo puede borrarse a sí misma.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Borrar solo los datos de estudio del servidor (la cuenta sigue existiendo).
create or replace function public.delete_my_data() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  delete from public.user_rows where user_id = auth.uid();
end $$;
revoke all on function public.delete_my_data() from public, anon;
grant execute on function public.delete_my_data() to authenticated;
