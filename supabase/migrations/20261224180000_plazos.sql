create type public.tipo_plazo as enum ('plazo', 'vista', 'tarea');

create table public.plazos (
  id uuid primary key default gen_random_uuid(),
  despacho_id uuid not null default privado.mi_despacho() references public.despachos (id),
  expediente_id uuid not null,
  tipo public.tipo_plazo not null default 'plazo',
  titulo text not null check (btrim(titulo) <> '' and char_length(titulo) <= 200),
  fecha date not null check (fecha between '1950-01-01' and '2100-12-31'),
  hora time,
  hecho boolean not null default false,
  -- Los pone `anotar_plazo_hecho`.
  hecho_en timestamptz,
  hecho_por uuid references public.perfiles (id) on delete set null,
  creado_en timestamptz not null default now(),
  -- El expediente tiene que ser del mismo despacho.
  foreign key (expediente_id, despacho_id) references public.expedientes (id, despacho_id)
);

create index plazos_expediente_idx on public.plazos (expediente_id, despacho_id, hecho, fecha);
create index plazos_despacho_idx on public.plazos (despacho_id, hecho, fecha);
create index plazos_hecho_por_idx on public.plazos (hecho_por);

create function privado.anotar_plazo_hecho()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not new.hecho then
    new.hecho_en := null;
    new.hecho_por := null;
  elsif tg_op = 'INSERT' or not old.hecho then
    new.hecho_en := now();
    new.hecho_por := auth.uid();
  end if;
  return new;
end;
$$;

create trigger plazos_hecho before insert or update of hecho on public.plazos
  for each row execute function privado.anotar_plazo_hecho();

revoke all on function privado.anotar_plazo_hecho() from public;

alter table public.plazos enable row level security;
revoke all on public.plazos from anon, authenticated;
grant all on public.plazos to service_role;
grant select on public.plazos to authenticated;
-- Un plazo no se borra ni cambia de expediente.
grant insert (id, expediente_id, tipo, titulo, fecha, hora) on public.plazos to authenticated;
grant update (tipo, titulo, fecha, hora, hecho) on public.plazos to authenticated;

create policy "Ver los plazos del despacho" on public.plazos
  for select to authenticated using (despacho_id = (select privado.mi_despacho()));
create policy "Crear plazos en el despacho" on public.plazos
  for insert to authenticated with check (despacho_id = (select privado.mi_despacho()));
create policy "Editar los plazos del despacho" on public.plazos
  for update to authenticated
  using (despacho_id = (select privado.mi_despacho()))
  with check (despacho_id = (select privado.mi_despacho()));
