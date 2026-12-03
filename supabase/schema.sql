-- Era dos Piratas: banco de dados no Supabase
-- Rode este arquivo inteiro uma vez em: Supabase > SQL Editor > New query > Run.

-- 1) Um pirata por conta. A ficha pública fica em "data".
create table if not exists public.piratas (
  id uuid primary key references auth.users (id) on delete cascade,
  mar smallint not null check (mar between 1 and 5),
  data jsonb not null check (pg_column_size(data) < 24000),
  updated_at timestamptz not null default now()
);
create index if not exists piratas_mar_updated on public.piratas (mar, updated_at desc);

-- 2) O diário fica separado: só o dono lê, e não vai para os outros jogadores em tempo real.
create table if not exists public.diarios (
  id uuid primary key references auth.users (id) on delete cascade,
  dia jsonb not null default '[]'::jsonb check (pg_column_size(dia) < 40000),
  updated_at timestamptz not null default now()
);

-- 3) A hora da última mudança é sempre a do servidor (ninguém consegue falsificar).
create or replace function public.tocar_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists piratas_tocar on public.piratas;
create trigger piratas_tocar before insert or update on public.piratas
  for each row execute function public.tocar_updated_at();
drop trigger if exists diarios_tocar on public.diarios;
create trigger diarios_tocar before insert or update on public.diarios
  for each row execute function public.tocar_updated_at();

-- 4) Regras de acesso (RLS)
alter table public.piratas enable row level security;
alter table public.diarios enable row level security;

drop policy if exists "todo mundo ve os piratas" on public.piratas;
create policy "todo mundo ve os piratas" on public.piratas
  for select to anon, authenticated using (true);

drop policy if exists "cada um cria o seu" on public.piratas;
create policy "cada um cria o seu" on public.piratas
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "cada um muda o seu" on public.piratas;
create policy "cada um muda o seu" on public.piratas
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "cada um apaga o seu" on public.piratas;
create policy "cada um apaga o seu" on public.piratas
  for delete to authenticated using ((select auth.uid()) = id);

drop policy if exists "diario so do dono" on public.diarios;
create policy "diario so do dono" on public.diarios
  for all to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- 5) Tempo real: avisa os navegadores quando um pirata muda.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'piratas'
  ) then
    alter publication supabase_realtime add table public.piratas;
  end if;
end $$;

-- 6) Faxina opcional: apaga piratas parados há mais de 60 dias.
-- Para rodar sozinho todo dia, ative a extensão pg_cron (Database > Extensions) e rode:
-- select cron.schedule('faxina-piratas', '0 4 * * *',
--   $$delete from public.piratas where updated_at < now() - interval '60 days'$$);
