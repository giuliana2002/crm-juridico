-- Lo que cada persona cuenta de sí misma: la ficha de quien trabaja en el despacho y los datos
-- que cada cliente completa por su cuenta.

create type public.presencia as enum ('en_linea', 'no_disponible', 'vacaciones');

alter table public.perfiles
  add constraint perfiles_id_despacho_key unique (id, despacho_id),
  add column foto_en timestamptz,
  add column telefono text check (char_length(telefono) <= 40),
  add column colegiacion text check (char_length(colegiacion) <= 80),
  add column especialidad text check (char_length(especialidad) <= 100),
  add column presentacion text check (char_length(presentacion) <= 200),
  add column presencia public.presencia not null default 'en_linea',
  add column vuelta_en date,
  add column suplente_id uuid,
  add foreign key (suplente_id, despacho_id) references public.perfiles (id, despacho_id),
  add check (presencia <> 'vacaciones' or vuelta_en is not null),
  add check (suplente_id <> id),
  add check (char_length(nombre) <= 200);

create index perfiles_suplente_idx on public.perfiles (suplente_id, despacho_id)
  where suplente_id is not null;

-- Ni el papel, ni el despacho, ni el acceso, ni la ficha a la que apunta la cuenta.
grant update (nombre, foto_en, telefono, colegiacion, especialidad, presentacion, presencia,
  vuelta_en, suplente_id) on public.perfiles to authenticated;
create policy "Cambiar el propio perfil" on public.perfiles
  for update to authenticated
  using (id = (select auth.uid()) and activo)
  with check (id = (select auth.uid()) and activo);

alter table public.clientes
  add column nacido_en date,
  add column contacto text check (char_length(contacto) <= 200),
  add column horario text check (horario in ('manana', 'tarde', 'cualquiera'));

-- El horario de la solicitud pasa a su dato propio, y el cliente puede cambiarlo.
create or replace function public.aceptar_solicitud(solicitud uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  despacho uuid := privado.exigir_administracion();
  s public.solicitudes;
  ficha uuid;
begin
  update public.solicitudes
    set estado = 'aceptada', respondida_en = now(), respondida_por = (select auth.uid())
    where id = solicitud and despacho_id = despacho and estado = 'pendiente'
    returning * into s;
  if not found then
    raise exception 'La solicitud ya está respondida' using errcode = 'P0002';
  end if;
  if s.papel = 'cliente' then
    insert into public.clientes (despacho_id, nombre, telefono, estado, notas, origen, horario)
      values (despacho, s.nombre, s.telefono, 'potencial', s.motivo, 'Solicitud en la web', s.horario)
      returning id into ficha;
  end if;
  return privado.guardar_invitacion(despacho, s.papel, s.nombre, ficha, s.id);
end;
$$;

-- De su ficha, el cliente ve y cambia solo esto. Las notas del despacho no salen de aquí.
create function public.mi_ficha()
returns table (
  tipo public.tipo_cliente, nif text, email text, telefono text, direccion text,
  nacido_en date, contacto text, horario text
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.tipo, c.nif, c.email, c.telefono, c.direccion, c.nacido_en, c.contacto, c.horario
  from public.clientes c join public.perfiles p on p.cliente_id = c.id
  where p.id = (select auth.uid()) and p.activo;
$$;

create function public.guardar_mi_ficha(
  nombre text, nif text, email text, telefono text, direccion text, nacido_en date,
  contacto text, horario text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  ficha uuid;
begin
  update public.perfiles p set nombre = btrim(guardar_mi_ficha.nombre)
    where p.id = (select auth.uid()) and p.activo and p.papel = 'cliente'
    returning p.cliente_id into ficha;
  if ficha is null then
    raise exception 'Solo para clientes' using errcode = '42501';
  end if;
  update public.clientes c set
    -- La ficha de una empresa conserva el nombre de la empresa.
    nombre = case c.tipo when 'fisica' then btrim(guardar_mi_ficha.nombre) else c.nombre end,
    nif = guardar_mi_ficha.nif, email = guardar_mi_ficha.email,
    telefono = guardar_mi_ficha.telefono, direccion = guardar_mi_ficha.direccion,
    nacido_en = guardar_mi_ficha.nacido_en, contacto = guardar_mi_ficha.contacto,
    horario = guardar_mi_ficha.horario
    where c.id = ficha;
end;
$$;

-- La ficha de quien trabaja en el despacho, tal como la ven los clientes.
create function public.mi_equipo()
returns table (
  id uuid, nombre text, foto_en timestamptz, telefono text, colegiacion text, especialidad text,
  presentacion text, presencia public.presencia, vuelta_en date,
  suplente text, suplente_telefono text
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.nombre, p.foto_en, p.telefono, p.colegiacion, p.especialidad, p.presentacion,
    p.presencia, p.vuelta_en, s.nombre, s.telefono
  from public.perfiles p
  left join public.perfiles s on s.id = p.suplente_id and s.activo and s.papel <> 'cliente'
  where p.despacho_id = privado.despacho_de_mi_cuenta() and p.activo and p.papel <> 'cliente'
  order by p.nombre;
$$;

revoke all on function
  public.mi_ficha(),
  public.guardar_mi_ficha(text, text, text, text, text, date, text, text),
  public.mi_equipo() from public, anon, authenticated;
grant execute on function
  public.mi_ficha(),
  public.guardar_mi_ficha(text, text, text, text, text, date, text, text),
  public.mi_equipo() to authenticated;

-- Fotos: un archivo por persona, con su identificador como nombre.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 524288, array['image/jpeg'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Cada uno ve la suya; el despacho, las de su gente y sus clientes; los clientes, las del
-- despacho, pero nunca la de otro cliente.
create function privado.puedo_ver_foto(archivo text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select from public.perfiles p
    where p.id::text = archivo and (
      (p.id = (select auth.uid()) and p.activo)
      or p.despacho_id = privado.mi_despacho()
      or (p.despacho_id = privado.despacho_de_mi_cuenta() and p.activo and p.papel <> 'cliente')
    )
  );
$$;
revoke all on function privado.puedo_ver_foto(text) from public;
grant execute on function privado.puedo_ver_foto(text) to authenticated, service_role;

create policy "Ver las fotos permitidas" on storage.objects
  for select to authenticated using (bucket_id = 'fotos' and privado.puedo_ver_foto(name));
create policy "Subir la propia foto" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'fotos' and name = (select auth.uid())::text
    and (select privado.despacho_de_mi_cuenta()) is not null
  );
create policy "Cambiar la propia foto" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'fotos' and name = (select auth.uid())::text
    and (select privado.despacho_de_mi_cuenta()) is not null
  )
  with check (bucket_id = 'fotos' and name = (select auth.uid())::text);
create policy "Quitar la propia foto" on storage.objects
  for delete to authenticated using (
    bucket_id = 'fotos' and name = (select auth.uid())::text
    and (select privado.despacho_de_mi_cuenta()) is not null
  );
