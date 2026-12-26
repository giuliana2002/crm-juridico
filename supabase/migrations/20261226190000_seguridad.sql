-- Cuentas compartidas, segundo paso al entrar y frenos contra los intentos en cadena.

-- La contraseña de una cuenta de prueba la conoce más de una persona. Nadie puede cambiarla ni
-- ponerle un segundo paso, porque dejaría fuera a las demás. Solo se marca con la clave secreta.
alter table public.perfiles add column compartida boolean not null default false;

create function privado.proteger_compartida()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  cuenta uuid := case tg_table_name when 'users' then new.id
    else (to_jsonb(new) ->> 'user_id')::uuid end;
begin
  if exists (select from public.perfiles where id = cuenta and compartida) then
    raise exception 'La cuenta es compartida y no se puede cambiar' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger proteger_compartida
  before update on auth.users for each row
  when (new.encrypted_password is distinct from old.encrypted_password
    or new.email is distinct from old.email)
  execute function privado.proteger_compartida();
create trigger proteger_compartida
  before insert on auth.mfa_factors for each row
  execute function privado.proteger_compartida();

-- Quien tiene puesto el segundo paso no ve nada hasta darlo, tampoco llamando a la base de datos.
create function privado.sesion_completa()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select auth.jwt()) ->> 'aal' = 'aal2', false) or not exists (
    select from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified'
  );
$$;

create or replace function privado.mi_despacho()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select despacho_id from public.perfiles
  where id = (select auth.uid()) and activo and papel <> 'cliente'
    and (select privado.sesion_completa());
$$;

create or replace function privado.despacho_que_administro()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select despacho_id from public.perfiles
  where id = (select auth.uid()) and activo and papel = 'administracion'
    and (select privado.sesion_completa());
$$;

create or replace function privado.despacho_de_mi_cuenta()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select despacho_id from public.perfiles
  where id = (select auth.uid()) and activo and (select privado.sesion_completa());
$$;

create policy "Dar el segundo paso" on public.perfiles
  as restrictive to authenticated using ((select privado.sesion_completa()));

-- Intentos recientes. No guarda correos ni direcciones de internet, solo su resumen, y se vacía sola.
create table privado.intentos (
  clave text primary key,
  veces integer not null default 1,
  hasta timestamptz not null
);

-- Suma un intento y dice si aún cabe en el máximo.
create function privado.cabe_otro(asunto text, maximo integer, plazo interval)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  total integer;
begin
  -- Sin esperar a los que esté usando otra persona que entra a la vez.
  delete from privado.intentos where clave in (
    select clave from privado.intentos where hasta < now() for update skip locked
  );
  insert into privado.intentos as i (clave, hasta)
    values (encode(extensions.digest(asunto, 'sha256'), 'hex'), now() + plazo)
    on conflict (clave) do update set veces = least(i.veces, maximo) + 1
    returning veces into total;
  return total <= maximo;
end;
$$;

-- El freno es por persona y sitio: fallar a propósito no deja fuera a la dueña de la cuenta.
create function public.puede_entrar(correo text, ip text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  -- Los intentos ya frenados de una cuenta no gastan los del resto de la oficina.
  select case
    when privado.cabe_otro('cuenta ' || left(ip, 100) || ' ' || lower(btrim(left(correo, 254))),
      8, '15 minutes')
    then privado.cabe_otro('sitio ' || left(ip, 100), 40, '15 minutes')
    else false end;
$$;

create function public.he_entrado(ip text)
returns void
language sql
security definer
set search_path = ''
as $$
  -- En el mismo orden que `puede_entrar`, para que dos entradas a la vez no se bloqueen entre sí.
  delete from privado.intentos where clave = encode(extensions.digest(
    'cuenta ' || left(ip, 100) || ' ' || lower((select auth.jwt()) ->> 'email'), 'sha256'), 'hex');
  -- Del sitio solo se descuenta este: con una cuenta propia no se borran los fallos en otras.
  update privado.intentos set veces = greatest(veces - 1, 0)
    where clave = encode(extensions.digest('sitio ' || left(ip, 100), 'sha256'), 'hex');
$$;

-- El formulario llama desde el navegador, así que la dirección es la de la persona. La pone
-- Cloudflare delante de Supabase y no se puede falsear. En local no llega y solo cuenta el total.
create or replace function public.pedir_acceso(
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
  ip text := nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip';
begin
  select id into destino from public.despachos where recibe_solicitudes;
  if destino is null then
    raise exception 'Ningún despacho recibe solicitudes' using errcode = 'P0002';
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
  -- El total solo evita que se llene la base de datos.
  if (ip is not null and not privado.cabe_otro('solicitud ' || ip, 5, '1 hour'))
    or (select count(*) from public.solicitudes s
        where s.despacho_id = destino and s.creado_en > now() - interval '1 hour') >= 300 then
    raise exception 'Demasiadas solicitudes' using errcode = 'P0001';
  end if;
  insert into public.solicitudes
      (despacho_id, papel, nombre, telefono, motivo, horario, correo, colegiacion)
    values (destino, para, btrim(pedir_acceso.nombre), pedir_acceso.telefono, pedir_acceso.motivo,
      pedir_acceso.horario, pedir_acceso.correo, pedir_acceso.colegiacion);
end;
$$;

revoke all on privado.intentos from public, anon, authenticated;
revoke all on function privado.proteger_compartida(), privado.sesion_completa(),
  privado.cabe_otro(text, integer, interval) from public;
grant execute on function privado.sesion_completa() to authenticated, service_role;
revoke all on function public.puede_entrar(text, text), public.he_entrado(text)
  from public, anon, authenticated;
grant execute on function public.puede_entrar(text, text) to anon, authenticated;
grant execute on function public.he_entrado(text) to authenticated;
