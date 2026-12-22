-- Quien se registra crea su propio despacho. Así nunca entra en uno ajeno.
create function public.crear_despacho(nombre_despacho text, nombre_persona text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  usuario uuid := (select auth.uid());
  nuevo uuid;
begin
  if usuario is null then
    raise exception 'Hace falta iniciar sesión' using errcode = '42501';
  end if;
  if char_length(nombre_despacho) > 200 or char_length(nombre_persona) > 200 then
    raise exception 'Nombre demasiado largo' using errcode = '22001';
  end if;

  -- Dos envíos a la vez esperan aquí; el segundo encuentra ya el despacho del primero.
  perform pg_advisory_xact_lock(hashtextextended(usuario::text, 0));
  select despacho_id into nuevo from public.perfiles where id = usuario;
  if found then
    return nuevo;
  end if;

  insert into public.despachos (nombre) values (btrim(nombre_despacho)) returning id into nuevo;
  insert into public.perfiles (id, despacho_id, nombre)
    values (usuario, nuevo, btrim(nombre_persona));
  return nuevo;
end;
$$;

revoke all on function public.crear_despacho(text, text) from public, anon;
grant execute on function public.crear_despacho(text, text) to authenticated;
