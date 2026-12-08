-- EcoFénix Red: esquema inicial del MVP.
-- Contrato descrito en docs/PLAN.md, sección 5. No editar una vez aplicada: crear otra migración.

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------

create table public.sectors (
  id text primary key,
  name text not null,
  center_lat double precision not null,
  center_lng double precision not null,
  meeting_point_name text not null,
  meeting_point_lat double precision not null,
  meeting_point_lng double precision not null,
  risk_level text not null default 'medio' check (risk_level in ('bajo', 'medio', 'alto')),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  phone text,
  role text not null default 'vecino' check (role in ('vecino', 'brigadista', 'operador')),
  sector_id text references public.sectors (id),
  address_ref text,
  has_vulnerable boolean not null default false,
  vulnerable_note text,
  consent_at timestamptz,
  created_at timestamptz not null default now(),
  -- Datos de una persona vulnerable solo con consentimiento explícito (LOPDP).
  constraint vulnerable_needs_consent check (not has_vulnerable or consent_at is not null)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  sector_id text not null references public.sectors (id),
  kind text not null check (kind in ('humo', 'incendio', 'vegetacion')),
  track text generated always as (case when kind = 'vegetacion' then 'preventivo' else 'emergencia' end) stored,
  status text not null default 'pendiente' check (
    status in ('pendiente', 'confirmado', 'controlado', 'descartado', 'validado', 'programado', 'resuelto')
  ),
  lat double precision,
  lng double precision,
  address_ref text,
  description text,
  photo_path text,
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint report_has_location check ((lat is not null and lng is not null) or address_ref is not null)
);
create index reports_status_idx on public.reports (status, created_at desc);
create index reports_sector_idx on public.reports (sector_id);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  sector_id text not null references public.sectors (id),
  severity text not null check (severity in ('moderada', 'alta')),
  message text not null,
  active boolean not null default true,
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);
create index alerts_active_idx on public.alerts (sector_id) where active;

create table public.safety_checks (
  alert_id uuid not null references public.alerts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  status text not null check (status in ('a_salvo', 'necesito_ayuda')),
  updated_at timestamptz not null default now(),
  primary key (alert_id, user_id)
);

create table public.brigade_visits (
  alert_id uuid not null references public.alerts (id) on delete cascade,
  household_id uuid not null references public.profiles (id) on delete cascade,
  brigadista_id uuid not null default auth.uid() references public.profiles (id),
  status text not null check (status in ('en_camino', 'atendido')),
  updated_at timestamptz not null default now(),
  primary key (alert_id, household_id)
);

-- ---------------------------------------------------------------------------
-- Funciones auxiliares (security definer para evitar recursión en RLS)
-- ---------------------------------------------------------------------------

create function public.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid()
$$;

create function public.my_sector() returns text
language sql stable security definer set search_path = '' as $$
  select sector_id from public.profiles where id = auth.uid()
$$;

create function public.is_operator() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select role = 'operador' from public.profiles where id = auth.uid()), false)
$$;

create function public.sector_has_active_alert(p_sector text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.alerts where sector_id = p_sector and active)
$$;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger reports_touch before update on public.reports
  for each row execute function public.touch_updated_at();
create trigger safety_touch before update on public.safety_checks
  for each row execute function public.touch_updated_at();
create trigger visits_touch before update on public.brigade_visits
  for each row execute function public.touch_updated_at();

-- El sector del reporte sale del perfil si el cliente no lo envía.
create function public.reports_default_sector() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.sector_id is null then
    new.sector_id := (select sector_id from public.profiles where id = new.created_by);
  end if;
  return new;
end $$;

create trigger reports_default_sector before insert on public.reports
  for each row execute function public.reports_default_sector();

-- Transiciones válidas (espejo de NEXT_STATUS en src/lib/types.ts).
create function public.reports_check_transition() returns trigger
language plpgsql as $$
declare
  ok boolean;
begin
  if new.status = old.status then
    return new;
  end if;
  ok := case
    when old.track = 'emergencia' then (old.status, new.status) in (
      ('pendiente', 'confirmado'), ('pendiente', 'descartado'), ('confirmado', 'controlado'))
    else (old.status, new.status) in (
      ('pendiente', 'validado'), ('pendiente', 'descartado'),
      ('validado', 'programado'), ('validado', 'resuelto'), ('programado', 'resuelto'))
  end;
  if not ok then
    raise exception 'Transición no permitida: % -> % (%)', old.status, new.status, old.track;
  end if;
  new.reviewed_by := auth.uid();
  new.reviewed_at := now();
  return new;
end $$;

create trigger reports_check_transition before update of status on public.reports
  for each row execute function public.reports_check_transition();

-- ---------------------------------------------------------------------------
-- RPC
-- ---------------------------------------------------------------------------

create function public.confirm_and_alert(p_report_id uuid, p_severity text, p_message text)
returns public.alerts
language plpgsql security definer set search_path = '' as $$
declare
  r public.reports;
  a public.alerts;
begin
  if not public.is_operator() then
    raise exception 'Solo un operador puede confirmar y alertar';
  end if;
  select * into r from public.reports where id = p_report_id for update;
  if r.id is null then
    raise exception 'Reporte no encontrado';
  end if;
  if r.track <> 'emergencia' then
    raise exception 'Solo los reportes de emergencia generan alertas';
  end if;
  update public.reports set status = 'confirmado' where id = r.id;
  insert into public.alerts (report_id, sector_id, severity, message, created_by)
    values (r.id, r.sector_id, p_severity, p_message, auth.uid())
    returning * into a;
  return a;
end $$;

create function public.close_alert(p_alert_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  a public.alerts;
begin
  if not public.is_operator() then
    raise exception 'Solo un operador puede cerrar alertas';
  end if;
  update public.alerts set active = false, closed_at = now()
    where id = p_alert_id and active
    returning * into a;
  if a.id is not null then
    update public.reports set status = 'controlado' where id = a.report_id and status = 'confirmado';
  end if;
end $$;

-- Uso solo desde el SQL editor o la CLI: convierte un usuario existente en operador.
create function public.promote_to_operator(p_email text, p_name text default 'Operador') returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid;
begin
  select id into uid from auth.users where email = p_email;
  if uid is null then
    raise exception 'No existe un usuario con email %', p_email;
  end if;
  insert into public.profiles (id, display_name, role, sector_id)
    values (uid, p_name, 'operador', 'la-vicentina')
    on conflict (id) do update set role = 'operador';
end $$;

revoke execute on function public.promote_to_operator(text, text) from public, anon, authenticated;
revoke execute on function public.confirm_and_alert(uuid, text, text) from public, anon;
revoke execute on function public.close_alert(uuid) from public, anon;
grant execute on function public.confirm_and_alert(uuid, text, text) to authenticated;
grant execute on function public.close_alert(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.sectors enable row level security;
alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.alerts enable row level security;
alter table public.safety_checks enable row level security;
alter table public.brigade_visits enable row level security;

-- sectors
create policy sectors_read on public.sectors for select to anon, authenticated using (true);
create policy sectors_operator_update on public.sectors for update to authenticated
  using (public.is_operator()) with check (public.is_operator());

-- profiles
create policy profiles_read_own on public.profiles for select to authenticated
  using (id = auth.uid());
create policy profiles_read_operator on public.profiles for select to authenticated
  using (public.is_operator());
create policy profiles_read_vulnerable_for_brigade on public.profiles for select to authenticated
  using (
    has_vulnerable
    and public.my_role() = 'brigadista'
    and sector_id = public.my_sector()
    and public.sector_has_active_alert(sector_id)
  );
create policy profiles_insert_own on public.profiles for insert to authenticated
  with check (id = auth.uid() and role in ('vecino', 'brigadista'));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and (role in ('vecino', 'brigadista') or public.is_operator()));

-- reports
create policy reports_insert_own on public.reports for insert to authenticated
  with check (created_by = auth.uid() and status = 'pendiente');
create policy reports_read_own on public.reports for select to authenticated
  using (created_by = auth.uid());
create policy reports_read_operator on public.reports for select to authenticated
  using (public.is_operator());
create policy reports_read_confirmed_sector on public.reports for select to authenticated
  using (status = 'confirmado' and sector_id = public.my_sector());
create policy reports_operator_update on public.reports for update to authenticated
  using (public.is_operator()) with check (public.is_operator());

-- alerts (se crean y cierran solo por RPC)
create policy alerts_read_sector on public.alerts for select to authenticated
  using (sector_id = public.my_sector() or public.is_operator());

-- safety_checks
create policy safety_read on public.safety_checks for select to authenticated
  using (user_id = auth.uid() or public.is_operator());
create policy safety_insert_own on public.safety_checks for insert to authenticated
  with check (user_id = auth.uid());
create policy safety_update_own on public.safety_checks for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- brigade_visits
create policy visits_read on public.brigade_visits for select to authenticated
  using (
    public.is_operator()
    or (public.my_role() = 'brigadista'
        and exists (select 1 from public.alerts a where a.id = alert_id and a.sector_id = public.my_sector()))
  );
create policy visits_insert_brigade on public.brigade_visits for insert to authenticated
  with check (public.my_role() = 'brigadista' and brigadista_id = auth.uid());
create policy visits_update_brigade on public.brigade_visits for update to authenticated
  using (public.my_role() = 'brigadista') with check (brigadista_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table
  public.reports, public.alerts, public.safety_checks, public.brigade_visits, public.sectors;

-- ---------------------------------------------------------------------------
-- Storage: fotos de reportes (lectura pública solo para el demo)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
  values ('report-photos', 'report-photos', true)
  on conflict (id) do nothing;

create policy report_photos_upload_own on storage.objects for insert to authenticated
  with check (bucket_id = 'report-photos' and (storage.foldername(name))[1] = auth.uid()::text);
