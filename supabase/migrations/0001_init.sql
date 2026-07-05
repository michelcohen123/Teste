-- Copa Bolão — schema inicial
-- Executar no SQL Editor do Supabase (ou via `supabase db push`).

-- ---------------------------------------------------------------------------
-- PROFILES (espelho de auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  avatar_url text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles são públicos para leitura"
  on public.profiles for select using (true);

create policy "usuário edita o próprio perfil"
  on public.profiles for update using (auth.uid() = id);

-- cria profile automaticamente no signup (login social)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- MATCHES (tabela administrável — resultados nunca são inventados:
-- sem resultado lançado, o jogo fica "aguardando resultado")
-- ---------------------------------------------------------------------------
create type public.match_stage as enum ('GROUP','R32','R16','QF','SF','3RD','F');
create type public.match_status as enum ('scheduled','live','finished');

create table public.matches (
  id integer primary key, -- número oficial FIFA (1–104)
  stage public.match_stage not null,
  group_name text check (group_name ~ '^[A-L]$'),
  kickoff_at timestamptz not null,
  stadium text not null,
  city text not null,
  home text not null,
  away text not null,
  home_code text, -- código flag-icons; null = vaga indefinida (ex.: "Vencedor Jogo 89")
  away_code text,
  status public.match_status not null default 'scheduled',
  home_score smallint check (home_score >= 0),
  away_score smallint check (away_score >= 0),
  pens text, -- "4-2" quando decidido nos pênaltis
  updated_at timestamptz not null default now()
);

create index matches_kickoff_idx on public.matches (kickoff_at);

alter table public.matches enable row level security;

create policy "jogos são públicos" on public.matches for select using (true);

create policy "só admin lança resultados"
  on public.matches for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

-- ---------------------------------------------------------------------------
-- PREDICTIONS
-- ---------------------------------------------------------------------------
create table public.predictions (
  user_id uuid not null references public.profiles (id) on delete cascade,
  match_id integer not null references public.matches (id) on delete cascade,
  home_score smallint not null check (home_score between 0 and 20),
  away_score smallint not null check (away_score between 0 and 20),
  points smallint, -- null até o jogo encerrar
  updated_at timestamptz not null default now(),
  primary key (user_id, match_id)
);

create index predictions_match_idx on public.predictions (match_id);

alter table public.predictions enable row level security;

-- travar palpite no kickoff é regra de banco, não só de UI
create or replace function public.match_is_open(p_match_id integer)
returns boolean language sql stable as $$
  select exists (
    select 1 from public.matches m
    where m.id = p_match_id and m.status = 'scheduled' and now() < m.kickoff_at
  );
$$;

create policy "palpite próprio, só antes do kickoff (insert)"
  on public.predictions for insert
  with check (auth.uid() = user_id and public.match_is_open(match_id));

create policy "palpite próprio, só antes do kickoff (update)"
  on public.predictions for update
  using (auth.uid() = user_id and public.match_is_open(match_id));

-- anti-espião: palpite alheio só fica visível depois do kickoff
create policy "leitura: meu palpite sempre, dos outros após o kickoff"
  on public.predictions for select
  using (
    auth.uid() = user_id
    or exists (select 1 from public.matches m where m.id = match_id and now() >= m.kickoff_at)
  );

-- ---------------------------------------------------------------------------
-- PONTUAÇÃO AUTOMÁTICA
--  exato = 5 · vencedor + saldo = 3 · só vencedor / empate não exato = 2 · 0
-- ---------------------------------------------------------------------------
create or replace function public.score_prediction(
  ph smallint, pa smallint, rh smallint, ra smallint
) returns smallint language sql immutable as $$
  select case
    when ph = rh and pa = ra then 5
    when sign(ph - pa) <> sign(rh - ra) then 0
    when rh = ra then 2 -- empate sem placar exato
    when (ph - pa) = (rh - ra) then 3
    else 2
  end::smallint;
$$;

create or replace function public.recompute_match_points()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'finished' and new.home_score is not null and new.away_score is not null then
    update public.predictions p
      set points = public.score_prediction(p.home_score, p.away_score, new.home_score, new.away_score)
      where p.match_id = new.id;
  else
    update public.predictions p set points = null where p.match_id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_match_result
  after update of home_score, away_score, status on public.matches
  for each row execute function public.recompute_match_points();

-- ---------------------------------------------------------------------------
-- POOLS (bolões privados)
-- ---------------------------------------------------------------------------
create table public.pools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 40),
  code text not null unique, -- código de convite (ex.: COPA-7QK2)
  owner_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.pool_members (
  pool_id uuid not null references public.pools (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (pool_id, user_id)
);

alter table public.pools enable row level security;
alter table public.pool_members enable row level security;

create or replace function public.is_pool_member(p_pool_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.pool_members pm
    where pm.pool_id = p_pool_id and pm.user_id = auth.uid()
  );
$$;

create policy "membro vê o bolão" on public.pools for select
  using (public.is_pool_member(id));

create policy "qualquer usuário cria bolão" on public.pools for insert
  with check (auth.uid() = owner_id);

create policy "membro vê membros" on public.pool_members for select
  using (public.is_pool_member(pool_id));

-- entrada é via RPC (para não expor códigos de convite via select em pools)
create or replace function public.join_pool(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_pool_id uuid;
begin
  select id into v_pool_id from public.pools where upper(code) = upper(trim(p_code));
  if v_pool_id is null then
    raise exception 'Código de convite inválido';
  end if;
  insert into public.pool_members (pool_id, user_id)
    values (v_pool_id, auth.uid())
    on conflict do nothing;
  return v_pool_id;
end;
$$;

create or replace function public.create_pool(p_name text)
returns table (pool_id uuid, code text) language plpgsql security definer set search_path = public as $$
declare
  v_code text;
  v_id uuid;
begin
  -- código legível, sem caracteres ambíguos (0/O, 1/I)
  v_code := 'COPA-' || (
    select string_agg(substr('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', (floor(random() * 32) + 1)::int, 1), '')
    from generate_series(1, 4)
  );
  insert into public.pools (name, code, owner_id) values (p_name, v_code, auth.uid())
    returning id into v_id;
  insert into public.pool_members (pool_id, user_id) values (v_id, auth.uid());
  return query select v_id, v_code;
end;
$$;

-- ---------------------------------------------------------------------------
-- RANKING (geral e por bolão)
-- desempate: nº de placares exatos, depois nome
-- ---------------------------------------------------------------------------
create or replace function public.get_ranking(p_pool_id uuid default null)
returns table (
  user_id uuid,
  name text,
  avatar_url text,
  points bigint,
  exact_count bigint,
  predictions_count bigint,
  position bigint
) language sql stable security definer set search_path = public as $$
  with base as (
    select
      pr.id as user_id,
      pr.name,
      pr.avatar_url,
      coalesce(sum(p.points), 0) as points,
      count(*) filter (where p.points = 5) as exact_count,
      count(p.match_id) as predictions_count
    from public.profiles pr
    left join public.predictions p on p.user_id = pr.id
    where p_pool_id is null
       or exists (select 1 from public.pool_members pm where pm.pool_id = p_pool_id and pm.user_id = pr.id)
    group by pr.id, pr.name, pr.avatar_url
  )
  select *,
    rank() over (order by points desc, exact_count desc, name asc) as position
  from base
  where p_pool_id is not null or predictions_count > 0 or points > 0
  order by position asc, name asc;
$$;

-- ---------------------------------------------------------------------------
-- REALTIME (ranking atualiza sem refresh)
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.predictions;
