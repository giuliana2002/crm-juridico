create extension if not exists pg_trgm with schema extensions;

-- Debe dar el mismo resultado que `normalizarBusqueda` en src/lib/busqueda.ts.
create function privado.normalizar_busqueda(texto text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(regexp_replace(
    lower(regexp_replace(normalize(texto, NFD), '[\u0300-\u036f]', '', 'g')), '\s+', ' ', 'g'
  ));
$$;

create type public.tipo_cliente as enum ('fisica', 'juridica');
create type public.estado_cliente as enum ('activo', 'potencial', 'inactivo');

create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  despacho_id uuid not null default privado.mi_despacho() references public.despachos (id),
  tipo public.tipo_cliente not null default 'fisica',
  estado public.estado_cliente not null default 'activo',
  nombre text not null check (btrim(nombre) <> '' and char_length(nombre) <= 200),
  nif text check (nif ~ '^[A-Z0-9]{9}$'),
  email text check (char_length(email) <= 254),
  telefono text check (char_length(telefono) <= 40),
  direccion text check (char_length(direccion) <= 300),
  notas text check (char_length(notas) <= 5000),
  origen text check (char_length(origen) <= 200),
  consentimiento_en date,
  conflicto_revisado_en date,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  busqueda text not null generated always as (
    privado.normalizar_busqueda(
      nombre || ' ' || coalesce(nif, '') || ' ' || coalesce(email, '') || ' '
      || regexp_replace(coalesce(telefono, ''), '\D', '', 'g')
    )
  ) stored,
  -- Permite que los expedientes exijan un cliente del mismo despacho.
  unique (id, despacho_id)
);

create unique index clientes_nif_unico on public.clientes (despacho_id, nif) where nif is not null;
create index clientes_despacho_nombre_idx on public.clientes (despacho_id, nombre);
create index clientes_busqueda_idx on public.clientes using gin (busqueda extensions.gin_trgm_ops);

create function privado.marcar_actualizacion()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

create trigger clientes_actualizado before update on public.clientes
  for each row execute function privado.marcar_actualizacion();

revoke all on function privado.normalizar_busqueda(text), privado.marcar_actualizacion() from public;
grant execute on function privado.normalizar_busqueda(text) to authenticated, service_role;

alter table public.clientes enable row level security;
revoke all on public.clientes from anon, authenticated;
grant all on public.clientes to service_role;
grant select on public.clientes to authenticated;
-- Sin `despacho_id`: un cliente no se puede mover de despacho. Sin borrado: se pasa a inactivo.
grant insert (id, tipo, estado, nombre, nif, email, telefono, direccion, notas,
  origen, consentimiento_en, conflicto_revisado_en)
  on public.clientes to authenticated;
grant update (tipo, estado, nombre, nif, email, telefono, direccion, notas,
  origen, consentimiento_en, conflicto_revisado_en)
  on public.clientes to authenticated;

create policy "Ver los clientes del despacho" on public.clientes
  for select to authenticated using (despacho_id = (select privado.mi_despacho()));
create policy "Crear clientes en el despacho" on public.clientes
  for insert to authenticated with check (despacho_id = (select privado.mi_despacho()));
create policy "Editar los clientes del despacho" on public.clientes
  for update to authenticated
  using (despacho_id = (select privado.mi_despacho()))
  with check (despacho_id = (select privado.mi_despacho()));
