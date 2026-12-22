-- Cada despacho es un espacio separado; cada usuario pertenece a uno.

create table public.despachos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (btrim(nombre) <> ''),
  creado_en timestamptz not null default now()
);

create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  despacho_id uuid not null references public.despachos (id),
  nombre text not null check (btrim(nombre) <> ''),
  creado_en timestamptz not null default now()
);

create index perfiles_despacho_id_idx on public.perfiles (despacho_id);

-- Fuera de `public` para que la API no la publique.
create schema privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated, service_role;

-- `security definer` evita que la política de `perfiles` se llame a sí misma.
create function privado.mi_despacho()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select despacho_id from public.perfiles where id = (select auth.uid());
$$;

revoke all on function privado.mi_despacho() from public;
grant execute on function privado.mi_despacho() to authenticated, service_role;

alter table public.despachos enable row level security;
alter table public.perfiles enable row level security;

-- Los usuarios solo leen: las altas se hacen desde los scripts.
revoke all on public.despachos, public.perfiles from anon, authenticated;
grant select on public.despachos, public.perfiles to authenticated;
grant all on public.despachos, public.perfiles to service_role;

create policy "Ver el propio despacho" on public.despachos
  for select to authenticated
  using (id = (select privado.mi_despacho()));

create policy "Ver a las personas del propio despacho" on public.perfiles
  for select to authenticated
  using (despacho_id = (select privado.mi_despacho()));
