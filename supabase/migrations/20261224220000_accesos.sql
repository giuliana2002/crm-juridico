-- Quién entra al despacho: papeles, solicitudes y códigos de un solo uso.
create extension if not exists pgcrypto with schema extensions;

create type public.papel as enum ('administracion', 'abogado', 'cliente');
create type public.estado_solicitud as enum ('pendiente', 'aceptada', 'rechazada');

alter table public.perfiles
  add column papel public.papel not null default 'abogado',
  add column activo boolean not null default true,
  add column cliente_id uuid,
  add foreign key (cliente_id, despacho_id) references public.clientes (id, despacho_id),
  -- Solo la cuenta de un cliente apunta a una ficha, y siempre a una.
  add check ((papel = 'cliente') = (cliente_id is not null));

create index perfiles_cliente_idx on public.perfiles (cliente_id) where cliente_id is not null;

-- El despacho que atiende las solicitudes de la web. Como mucho hay uno.
alter table public.despachos add column recibe_solicitudes boolean not null default false;
create unique index despachos_recibe_solicitudes on public.despachos (recibe_solicitudes)
  where recibe_solicitudes;

-- Todas las políticas del despacho pasan por aquí: ni los clientes ni las cuentas sin acceso
-- ven nada de lo que protegen.
create or replace function privado.mi_despacho()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select despacho_id from public.perfiles
  where id = (select auth.uid()) and activo and papel <> 'cliente';
$$;

create function privado.despacho_que_administro()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select despacho_id from public.perfiles
  where id = (select auth.uid()) and activo and papel = 'administracion';
$$;

create function privado.despacho_de_mi_cuenta()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select despacho_id from public.perfiles where id = (select auth.uid()) and activo;
$$;

create policy "Ver el propio perfil" on public.perfiles
  for select to authenticated using (id = (select auth.uid()) and activo);
create policy "Ver el nombre del despacho de la propia cuenta" on public.despachos
  for select to authenticated using (id = (select privado.despacho_de_mi_cuenta()));

create table public.solicitudes (
  id uuid primary key default gen_random_uuid(),
  despacho_id uuid not null references public.despachos (id),
  papel public.papel not null check (papel <> 'administracion'),
  nombre text not null check (btrim(nombre) <> '' and char_length(nombre) <= 200),
  telefono text check (char_length(telefono) <= 40),
  correo text check (char_length(correo) <= 254),
  colegiacion text check (char_length(colegiacion) <= 40),
  motivo text check (char_length(motivo) <= 1000),
  horario text check (horario in ('manana', 'tarde', 'cualquiera')),
  estado public.estado_solicitud not null default 'pendiente',
  creado_en timestamptz not null default now(),
  respondida_en timestamptz,
  respondida_por uuid references public.perfiles (id) on delete set null,
  check (papel <> 'cliente' or (telefono is not null and motivo is not null and horario is not null)),
  check (papel <> 'abogado' or (correo is not null and colegiacion is not null))
);

create index solicitudes_despacho_idx on public.solicitudes (despacho_id, estado, creado_en desc);

create table public.invitaciones (
  id uuid primary key default gen_random_uuid(),
  despacho_id uuid not null references public.despachos (id),
  papel public.papel not null check (papel <> 'administracion'),
  nombre text not null check (btrim(nombre) <> '' and char_length(nombre) <= 200),
  cliente_id uuid,
  solicitud_id uuid references public.solicitudes (id),
  -- El código no se guarda: solo su resumen, para comprobarlo.
  resumen text not null unique,
  creado_en timestamptz not null default now(),
  caduca_en timestamptz not null default now() + interval '7 days',
  usada_en timestamptz,
  anulada_en timestamptz,
  foreign key (cliente_id, despacho_id) references public.clientes (id, despacho_id),
  check ((papel = 'cliente') = (cliente_id is not null))
);

create index invitaciones_despacho_idx on public.invitaciones (despacho_id, creado_en desc);

alter table public.solicitudes enable row level security;
alter table public.invitaciones enable row level security;
revoke all on public.solicitudes, public.invitaciones from anon, authenticated;
grant all on public.solicitudes, public.invitaciones to service_role;
grant select on public.solicitudes to authenticated;
grant select (id, despacho_id, papel, nombre, cliente_id, solicitud_id, creado_en, caduca_en,
  usada_en, anulada_en) on public.invitaciones to authenticated;

create policy "La administración ve las solicitudes" on public.solicitudes
  for select to authenticated using (despacho_id = (select privado.despacho_que_administro()));
create policy "La administración ve las invitaciones" on public.invitaciones
  for select to authenticated using (despacho_id = (select privado.despacho_que_administro()));

-- Solo se escribe con las funciones de abajo.

create function privado.resumir_codigo(codigo text)
returns text
language sql
immutable
set search_path = ''
as $$
  select encode(extensions.digest(upper(regexp_replace(codigo, '[^A-Za-z0-9]', '', 'g')), 'sha256'), 'hex');
$$;

-- Sin letras ni números que se confundan al dictarlo. 32 símbolos: un byte no favorece a ninguno.
create function privado.nuevo_codigo(para public.papel)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  simbolos constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  azar bytea := extensions.gen_random_bytes(8);
  codigo text := '';
begin
  for i in 0..7 loop
    codigo := codigo || substr(simbolos, get_byte(azar, i) % 32 + 1, 1);
  end loop;
  return case para when 'cliente' then 'CL-' else 'AB-' end
    || left(codigo, 4) || '-' || right(codigo, 4);
end;
$$;

create function privado.exigir_administracion()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  despacho uuid := privado.despacho_que_administro();
begin
  if despacho is null then
    raise exception 'Solo la administración puede hacerlo' using errcode = '42501';
  end if;
  return despacho;
end;
$$;

create function privado.guardar_invitacion(
  despacho uuid, para public.papel, persona text, ficha uuid, solicitud uuid
)
returns text
language plpgsql
set search_path = ''
as $$
declare
  codigo text := privado.nuevo_codigo(para);
begin
  insert into public.invitaciones (despacho_id, papel, nombre, cliente_id, solicitud_id, resumen)
    values (despacho, para, btrim(persona), ficha, solicitud, privado.resumir_codigo(codigo));
  return codigo;
end;
$$;

-- Desde la web, sin cuenta.
create function public.pedir_acceso(
  para public.papel, nombre text, telefono text default null, motivo text default null,
  horario text default null, correo text default null, colegiacion text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  destino uuid;
begin
  select id into destino from public.despachos where recibe_solicitudes;
  if destino is null then
    raise exception 'Ningún despacho recibe solicitudes' using errcode = 'P0002';
  end if;
  if (select count(*) from public.solicitudes s
      where s.despacho_id = destino and s.creado_en > now() - interval '1 hour') >= 30 then
    raise exception 'Demasiadas solicitudes' using errcode = 'P0001';
  end if;
  -- Un segundo envío de la misma persona no se repite en la lista.
  if exists (
    select from public.solicitudes s
    where s.despacho_id = destino and s.estado = 'pendiente' and s.papel = para
      and lower(s.nombre) = lower(btrim(pedir_acceso.nombre))
      and s.telefono is not distinct from pedir_acceso.telefono
      and s.correo is not distinct from pedir_acceso.correo
  ) then
    return;
  end if;
  insert into public.solicitudes
      (despacho_id, papel, nombre, telefono, motivo, horario, correo, colegiacion)
    values (destino, para, btrim(pedir_acceso.nombre), pedir_acceso.telefono, pedir_acceso.motivo,
      pedir_acceso.horario, pedir_acceso.correo, pedir_acceso.colegiacion);
end;
$$;

-- Al aceptar a un cliente se le abre una ficha nueva. Nunca se une sola a una que ya exista:
-- bastaría con saber un nombre y un teléfono para ver los asuntos de otra persona.
create function public.aceptar_solicitud(solicitud uuid)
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
    insert into public.clientes (despacho_id, nombre, telefono, estado, notas, origen)
      values (despacho, s.nombre, s.telefono, 'potencial',
        s.motivo || case s.horario
          when 'manana' then E'\nPrefiere que le llamen por la mañana.'
          when 'tarde' then E'\nPrefiere que le llamen por la tarde.'
          else '' end,
        'Solicitud en la web')
      returning id into ficha;
  end if;
  return privado.guardar_invitacion(despacho, s.papel, s.nombre, ficha, s.id);
end;
$$;

create function public.rechazar_solicitud(solicitud uuid, deshacer boolean default false)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  despacho uuid := privado.exigir_administracion();
begin
  update public.solicitudes
    set estado = case when deshacer then 'pendiente' else 'rechazada' end::public.estado_solicitud,
      respondida_en = case when deshacer then null else now() end,
      respondida_por = case when deshacer then null else (select auth.uid()) end
    where id = solicitud and despacho_id = despacho
      and estado = case when deshacer then 'rechazada' else 'pendiente' end::public.estado_solicitud;
end;
$$;

-- Con `ficha`, la cuenta será la de ese cliente; sin ella se le abre una nueva.
create function public.invitar(para public.papel, persona text, ficha uuid default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  despacho uuid := privado.exigir_administracion();
begin
  if para = 'cliente' and ficha is null then
    insert into public.clientes (despacho_id, nombre, estado, origen)
      values (despacho, btrim(persona), 'potencial', 'Invitación') returning id into ficha;
  end if;
  return privado.guardar_invitacion(
    despacho, para, persona, case when para = 'cliente' then ficha end, null
  );
end;
$$;

-- Si se pierde el código: el anterior deja de valer y empieza otro plazo de siete días.
create function public.renovar_invitacion(invitacion uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  despacho uuid := privado.exigir_administracion();
  para public.papel;
  codigo text;
begin
  select papel into para from public.invitaciones
    where id = invitacion and despacho_id = despacho and usada_en is null for update;
  if not found then
    raise exception 'Esa invitación ya no se puede cambiar' using errcode = 'P0002';
  end if;
  codigo := privado.nuevo_codigo(para);
  update public.invitaciones
    set resumen = privado.resumir_codigo(codigo), caduca_en = now() + interval '7 days',
      anulada_en = null
    where id = invitacion;
  return codigo;
end;
$$;

create function public.anular_invitacion(invitacion uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  despacho uuid := privado.exigir_administracion();
begin
  update public.invitaciones set anulada_en = now()
    where id = invitacion and despacho_id = despacho and usada_en is null and anulada_en is null;
end;
$$;

-- Nadie se quita el acceso a sí mismo: así el despacho nunca se queda sin administración.
create function public.cambiar_acceso(persona uuid, permitir boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  despacho uuid := privado.exigir_administracion();
begin
  if persona = (select auth.uid()) then
    raise exception 'No puedes quitarte el acceso' using errcode = '42501';
  end if;
  update public.perfiles set activo = permitir where id = persona and despacho_id = despacho;
end;
$$;

-- Lo que se enseña antes de crear la cuenta. Un código que no vale no devuelve nada.
create function public.mirar_codigo(codigo text)
returns table (papel public.papel, nombre text, despacho text)
language sql
stable
security definer
set search_path = ''
as $$
  select i.papel, i.nombre, d.nombre
  from public.invitaciones i join public.despachos d on d.id = i.despacho_id
  where i.resumen = privado.resumir_codigo(codigo)
    and i.usada_en is null and i.anulada_en is null and i.caduca_en > now();
$$;

-- Une la cuenta recién creada al despacho. Repetirlo con la misma cuenta no cambia nada.
create function public.canjear_codigo(codigo text, persona text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  usuario uuid := (select auth.uid());
  i public.invitaciones;
begin
  if usuario is null then
    raise exception 'Hace falta iniciar sesión' using errcode = '42501';
  end if;
  -- Un segundo envío a la vez espera aquí y encuentra el perfil ya creado.
  perform pg_advisory_xact_lock(hashtextextended(usuario::text, 0));
  if exists (select from public.perfiles where id = usuario) then
    return true;
  end if;
  update public.invitaciones set usada_en = now()
    where resumen = privado.resumir_codigo(codigo)
      and usada_en is null and anulada_en is null and caduca_en > now()
    returning * into i;
  if not found then
    return false;
  end if;
  insert into public.perfiles (id, despacho_id, nombre, papel, cliente_id)
    values (usuario, i.despacho_id, left(coalesce(nullif(btrim(persona), ''), i.nombre), 200),
      i.papel, i.cliente_id);
  return true;
end;
$$;

-- Lo único que un cliente ve de sus expedientes.
create function public.mis_asuntos()
returns table (
  id uuid, titulo text, referencia text, materia public.materia, fase public.fase_expediente,
  estado public.estado_expediente
)
language sql
stable
security definer
set search_path = ''
as $$
  select e.id, e.titulo, e.referencia, e.materia, e.fase, e.estado
  from public.expedientes e
  join public.perfiles p on p.cliente_id = e.cliente_id and p.despacho_id = e.despacho_id
  where p.id = (select auth.uid()) and p.activo and p.papel = 'cliente'
  order by e.estado, e.abierto_en desc;
$$;

revoke all on all functions in schema privado from public;
grant execute on function privado.despacho_que_administro(), privado.despacho_de_mi_cuenta()
  to authenticated, service_role;

revoke all on function
  public.pedir_acceso(public.papel, text, text, text, text, text, text),
  public.aceptar_solicitud(uuid), public.rechazar_solicitud(uuid, boolean),
  public.invitar(public.papel, text, uuid), public.renovar_invitacion(uuid),
  public.anular_invitacion(uuid), public.cambiar_acceso(uuid, boolean),
  public.mirar_codigo(text), public.canjear_codigo(text, text), public.mis_asuntos()
  from public, anon, authenticated;
grant execute on function
  public.pedir_acceso(public.papel, text, text, text, text, text, text),
  public.mirar_codigo(text) to anon, authenticated;
grant execute on function
  public.aceptar_solicitud(uuid), public.rechazar_solicitud(uuid, boolean),
  public.invitar(public.papel, text, uuid), public.renovar_invitacion(uuid),
  public.anular_invitacion(uuid), public.cambiar_acceso(uuid, boolean),
  public.canjear_codigo(text, text), public.mis_asuntos() to authenticated;
