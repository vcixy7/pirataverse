-- Era dos Piratas: banco de dados no Supabase
-- Rode este arquivo inteiro em: Supabase > SQL Editor > New query > Run.
-- Pode rodar de novo sempre que ele mudar: nada é apagado, só o que falta é criado.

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

-- 5) Amigos: pedido de amizade entre jogadores (de quem pediu para quem recebeu).
create table if not exists public.amigos (
  de uuid not null references auth.users (id) on delete cascade,
  para uuid not null references auth.users (id) on delete cascade,
  ok boolean not null default false,
  criado timestamptz not null default now(),
  primary key (de, para),
  check (de <> para)
);
create index if not exists amigos_para on public.amigos (para);
alter table public.amigos enable row level security;

drop policy if exists "amizade so dos dois" on public.amigos;
create policy "amizade so dos dois" on public.amigos
  for select to authenticated using ((select auth.uid()) in (de, para));

drop policy if exists "pedir amizade" on public.amigos;
create policy "pedir amizade" on public.amigos
  for insert to authenticated with check ((select auth.uid()) = de and ok = false);

drop policy if exists "aceitar amizade" on public.amigos;
create policy "aceitar amizade" on public.amigos
  for update to authenticated using ((select auth.uid()) = para) with check ((select auth.uid()) = para);

drop policy if exists "desfazer amizade" on public.amigos;
create policy "desfazer amizade" on public.amigos
  for delete to authenticated using ((select auth.uid()) in (de, para));

-- no máximo 200 pedidos por pessoa (evita spam)
create or replace function public.limite_amigos() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.amigos where de = new.de) >= 200 then
    raise exception 'limite de pedidos de amizade';
  end if;
  return new;
end $$;
drop trigger if exists amigos_limite on public.amigos;
create trigger amigos_limite before insert on public.amigos
  for each row execute function public.limite_amigos();

-- 6) Permissões das tabelas. Sem isto o Supabase responde "permission denied" e ninguém joga online.
-- (As regras acima, de RLS, continuam decidindo QUAIS linhas cada um pode ver e mudar.)
grant usage on schema public to anon, authenticated;
grant select on public.piratas to anon, authenticated;
grant insert, update, delete on public.piratas to authenticated;
grant select, insert, update, delete on public.diarios to authenticated;
grant select, insert, delete on public.amigos to authenticated;
grant update (ok) on public.amigos to authenticated; -- quem recebe só pode mudar o "aceito"
-- o servidor vivo (motor/) usa a chave secreta, que entra como service_role
grant usage on schema public to service_role;
grant select, insert, update, delete on public.piratas, public.diarios to service_role;

-- 7) Tempo real: avisa os navegadores quando um pirata muda ou chega um pedido de amizade.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'piratas'
  ) then
    alter publication supabase_realtime add table public.piratas;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'amigos'
  ) then
    alter publication supabase_realtime add table public.amigos;
  end if;
end $$;

-- 8) Faxina opcional: apaga piratas parados há mais de 60 dias.
-- Para rodar sozinho todo dia, ative a extensão pg_cron (Database > Extensions) e rode:
-- select cron.schedule('faxina-piratas', '0 4 * * *',
--   $$delete from public.piratas where updated_at < now() - interval '60 days'$$);

-- 9) Conversa: na ilha, no mar (região) ou em todos os mares. Mensagens somem depois de 3 dias.
create table if not exists public.chat (
  id bigint generated always as identity primary key,
  uid uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mar smallint not null check (mar between 1 and 5),
  esc text not null check (esc in ('ilha', 'mar', 'todos')),
  zona text not null default '' check (char_length(zona) <= 4),
  isl smallint,
  nome text not null check (char_length(nome) between 1 and 40),
  txt text not null check (char_length(txt) between 1 and 200),
  criado timestamptz not null default now()
);
create index if not exists chat_mar_criado on public.chat (mar, criado desc);
create index if not exists chat_uid_criado on public.chat (uid, criado desc);
alter table public.chat enable row level security;

drop policy if exists "conversa todo mundo le" on public.chat;
create policy "conversa todo mundo le" on public.chat
  for select to authenticated using (true);

drop policy if exists "conversa cada um fala por si" on public.chat;
create policy "conversa cada um fala por si" on public.chat
  for insert to authenticated with check ((select auth.uid()) = uid);

drop policy if exists "conversa apaga a propria" on public.chat;
create policy "conversa apaga a propria" on public.chat
  for delete to authenticated using ((select auth.uid()) = uid);

-- hora sempre do servidor, no máximo 8 mensagens por minuto por pessoa, e faxina do que passou de 3 dias
create or replace function public.chat_regras() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.criado := now();
  if (select count(*) from public.chat where uid = new.uid and criado > now() - interval '1 minute') >= 8 then
    raise exception 'calma: muitas mensagens seguidas';
  end if;
  delete from public.chat where criado < now() - interval '3 days';
  return new;
end $$;
drop trigger if exists chat_regras on public.chat;
create trigger chat_regras before insert on public.chat
  for each row execute function public.chat_regras();

grant select, insert, delete on public.chat to authenticated;
