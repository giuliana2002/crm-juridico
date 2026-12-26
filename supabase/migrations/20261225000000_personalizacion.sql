-- Lo que cada despacho, cada abogado y cada cliente ponen a su gusto.

create type public.fondo as enum ('noche', 'bosque', 'vino', 'grafito');
create type public.orden_carpetas as enum ('movimiento', 'plazo', 'materia');
create type public.tamano_letra as enum ('normal', 'grande', 'enorme');
create type public.canal_aviso as enum ('correo', 'llamada', 'ambos');

alter table public.despachos
  add column color public.fondo not null default 'noche',
  add column saludo text check (char_length(saludo) <= 200),
  add column logo_en timestamptz,
  add check (char_length(nombre) <= 120);

grant update (nombre, color, saludo, logo_en) on public.despachos to authenticated;
create policy "La administración cambia su despacho" on public.despachos
  for update to authenticated
  using (id = (select privado.despacho_que_administro()))
  with check (id = (select privado.despacho_que_administro()));

alter table public.perfiles
  -- Sin elegir, el cliente ve el color de su despacho.
  add column fondo public.fondo,
  add column orden public.orden_carpetas not null default 'movimiento',
  add column aviso_dias smallint not null default 7 check (aviso_dias in (1, 3, 7)),
  add column trato text check (char_length(trato) <= 80),
  add column letra public.tamano_letra not null default 'normal',
  add column avisar_por public.canal_aviso;

grant update (fondo, orden, aviso_dias, trato, letra, avisar_por)
  on public.perfiles to authenticated;

-- Para ordenar los expedientes por su próximo plazo. Respeta los permisos de quien pregunta.
create function public.proximo_plazo(expediente public.expedientes)
returns date
language sql
stable
set search_path = ''
as $$
  select min(fecha) from public.plazos where expediente_id = expediente.id and not hecho;
$$;
revoke all on function public.proximo_plazo(public.expedientes) from public, anon;
grant execute on function public.proximo_plazo(public.expedientes) to authenticated;

-- Quien tiene un código ve la imagen del despacho que le invita.
drop function public.mirar_codigo(text);
create function public.mirar_codigo(codigo text)
returns table (
  papel public.papel, nombre text, despacho text, despacho_id uuid, color public.fondo,
  saludo text, logo_en timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select i.papel, i.nombre, d.nombre, d.id, d.color, d.saludo, d.logo_en
  from public.invitaciones i join public.despachos d on d.id = i.despacho_id
  where i.resumen = privado.resumir_codigo(codigo)
    and i.usada_en is null and i.anulada_en is null and i.caduca_en > now();
$$;
revoke all on function public.mirar_codigo(text) from public;
grant execute on function public.mirar_codigo(text) to anon, authenticated;

-- El logotipo es público: también lo ve quien todavía no tiene cuenta.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logotipos', 'logotipos', true, 524288, array['image/png'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "La administración ve su logotipo" on storage.objects
  for select to authenticated using (
    bucket_id = 'logotipos' and name = (select privado.despacho_que_administro())::text
  );
create policy "La administración sube su logotipo" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'logotipos' and name = (select privado.despacho_que_administro())::text
  );
create policy "La administración cambia su logotipo" on storage.objects
  for update to authenticated
  using (bucket_id = 'logotipos' and name = (select privado.despacho_que_administro())::text)
  with check (bucket_id = 'logotipos' and name = (select privado.despacho_que_administro())::text);
create policy "La administración quita su logotipo" on storage.objects
  for delete to authenticated using (
    bucket_id = 'logotipos' and name = (select privado.despacho_que_administro())::text
  );
