-- Almacén privado: los archivos solo se abren con enlaces que caducan.
insert into storage.buckets (id, name, public, file_size_limit)
values ('documentos', 'documentos', false, 52428800)
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit;

create type public.estado_documento as enum ('pendiente', 'listo');

alter table public.expedientes
  add constraint expedientes_id_cliente_despacho_key unique (id, cliente_id, despacho_id);

create table public.documentos (
  id uuid primary key default gen_random_uuid(),
  despacho_id uuid not null default privado.mi_despacho() references public.despachos (id),
  cliente_id uuid not null,
  expediente_id uuid,
  nombre text not null check (btrim(nombre) <> '' and char_length(nombre) <= 200),
  tamano bigint not null check (tamano between 1 and 52428800),
  -- `pendiente` hasta comprobar que el archivo ha llegado entero.
  estado public.estado_documento not null default 'pendiente',
  subido_por uuid default auth.uid() references public.perfiles (id) on delete set null,
  creado_en timestamptz not null default now(),
  ruta text not null generated always as (despacho_id::text || '/' || id::text) stored,
  busqueda text not null generated always as (privado.normalizar_busqueda(nombre)) stored,
  foreign key (cliente_id, despacho_id) references public.clientes (id, despacho_id),
  -- Si lleva expediente, tiene que ser de ese mismo cliente.
  foreign key (expediente_id, cliente_id, despacho_id)
    references public.expedientes (id, cliente_id, despacho_id)
);

create index documentos_despacho_idx on public.documentos (despacho_id, creado_en desc);
create index documentos_cliente_idx on public.documentos (cliente_id, despacho_id);
create index documentos_expediente_idx
  on public.documentos (expediente_id, cliente_id, despacho_id);
create index documentos_subido_por_idx on public.documentos (subido_por);

-- Un documento solo pasa a `listo` si su archivo está en el almacén con el tamaño anunciado.
create function privado.comprobar_archivo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from storage.objects
    where bucket_id = 'documentos'
      and name = new.despacho_id::text || '/' || new.id::text
      and (metadata ->> 'size')::bigint = new.tamano
  ) then
    raise exception 'El archivo no ha llegado entero' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke all on function privado.comprobar_archivo() from public;

create trigger documentos_comprobar_alta before insert on public.documentos
  for each row when (new.estado = 'listo') execute function privado.comprobar_archivo();
create trigger documentos_comprobar_cambio before update of estado on public.documentos
  for each row when (new.estado = 'listo') execute function privado.comprobar_archivo();

alter table public.documentos enable row level security;
revoke all on public.documentos from anon, authenticated;
grant all on public.documentos to service_role;
grant select on public.documentos to authenticated;
grant insert (id, cliente_id, expediente_id, nombre, tamano) on public.documentos to authenticated;
grant update (estado) on public.documentos to authenticated;

create policy "Ver los documentos del despacho" on public.documentos
  for select to authenticated using (despacho_id = (select privado.mi_despacho()));
create policy "Añadir documentos al despacho" on public.documentos
  for insert to authenticated with check (despacho_id = (select privado.mi_despacho()));
create policy "Confirmar los documentos del despacho" on public.documentos
  for update to authenticated
  using (despacho_id = (select privado.mi_despacho()))
  with check (despacho_id = (select privado.mi_despacho()));

-- En el almacén manda la tabla: solo se sube lo anunciado y solo se abre lo que está listo.
create policy "Subir los archivos anunciados" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'documentos'
    and name in (
      select ruta from public.documentos
      where despacho_id = (select privado.mi_despacho()) and estado = 'pendiente'
    )
  );
create policy "Abrir los archivos del despacho" on storage.objects
  for select to authenticated using (
    bucket_id = 'documentos'
    and name in (
      select ruta from public.documentos
      where despacho_id = (select privado.mi_despacho()) and estado = 'listo'
    )
  );

-- Para encontrar un documento también por su cliente o su expediente.
create view public.documentos_listos with (security_invoker = true) as
select
  d.id, d.nombre, d.tamano, d.creado_en, d.ruta,
  d.cliente_id, c.nombre as cliente,
  d.expediente_id, e.titulo as expediente,
  d.busqueda || ' ' || c.busqueda || ' ' || coalesce(e.busqueda, '') as busqueda
from public.documentos d
join public.clientes c on c.id = d.cliente_id
left join public.expedientes e on e.id = d.expediente_id
where d.estado = 'listo';

revoke all on public.documentos_listos from anon, authenticated;
grant select on public.documentos_listos to authenticated, service_role;
