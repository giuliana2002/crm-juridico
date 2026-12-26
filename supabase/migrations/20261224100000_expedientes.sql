create type public.materia as enum ('laboral', 'familia', 'civil', 'penal', 'administrativo', 'otra');
create type public.fase_expediente as enum ('estudio', 'reclamacion', 'demanda', 'juicio', 'sentencia');
create type public.estado_expediente as enum ('abierto', 'cerrado', 'archivado');
create type public.tipo_actuacion as enum ('llamada', 'correo', 'reunion', 'escrito', 'nota', 'fase');

create table public.expedientes (
  id uuid primary key default gen_random_uuid(),
  despacho_id uuid not null default privado.mi_despacho() references public.despachos (id),
  cliente_id uuid not null,
  -- La pone `numerar_expediente`.
  referencia text not null default '',
  titulo text not null check (btrim(titulo) <> '' and char_length(titulo) <= 200),
  materia public.materia not null,
  fase public.fase_expediente not null default 'estudio',
  estado public.estado_expediente not null default 'abierto',
  abierto_en date not null default (now() at time zone 'Europe/Madrid')::date
    check (abierto_en between '1950-01-01' and '2100-12-31'),
  descripcion text check (char_length(descripcion) <= 5000),
  pretension text check (char_length(pretension) <= 300),
  contrario text check (char_length(contrario) <= 200),
  procedimiento text check (char_length(procedimiento) <= 200),
  juzgado text check (char_length(juzgado) <= 200),
  autos text check (char_length(autos) <= 50),
  nig text check (char_length(nig) <= 50),
  honorarios text check (char_length(honorarios) <= 200),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  busqueda text not null generated always as (
    privado.normalizar_busqueda(
      referencia || ' ' || titulo || ' ' || coalesce(contrario, '') || ' '
      || coalesce(juzgado, '') || ' ' || coalesce(autos, '') || ' ' || coalesce(nig, '')
    )
  ) stored,
  unique (id, despacho_id),
  unique (despacho_id, referencia),
  -- El cliente tiene que ser del mismo despacho.
  foreign key (cliente_id, despacho_id) references public.clientes (id, despacho_id)
);

create index expedientes_cliente_idx on public.expedientes (cliente_id, despacho_id);
create index expedientes_despacho_estado_idx
  on public.expedientes (despacho_id, estado, actualizado_en desc);
create index expedientes_busqueda_idx
  on public.expedientes using gin (busqueda extensions.gin_trgm_ops);

create table public.actuaciones (
  id uuid primary key default gen_random_uuid(),
  despacho_id uuid not null default privado.mi_despacho() references public.despachos (id),
  expediente_id uuid not null,
  autor_id uuid default auth.uid() references public.perfiles (id) on delete set null,
  tipo public.tipo_actuacion not null,
  texto text not null check (btrim(texto) <> '' and char_length(texto) <= 5000),
  fecha date not null default (now() at time zone 'Europe/Madrid')::date
    check (fecha between '1950-01-01' and '2100-12-31'),
  creado_en timestamptz not null default now(),
  foreign key (expediente_id, despacho_id) references public.expedientes (id, despacho_id)
);

create index actuaciones_expediente_idx
  on public.actuaciones (expediente_id, despacho_id, fecha desc, creado_en desc);
create index actuaciones_despacho_idx on public.actuaciones (despacho_id);
create index actuaciones_autor_idx on public.actuaciones (autor_id);

-- Referencia correlativa por despacho y año: 2026/0001, 2026/0002…
create function privado.numerar_expediente()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  anio text := to_char(new.abierto_en, 'YYYY');
  ultimo int;
begin
  -- Quien crea otro expediente a la vez espera aquí hasta que termine este.
  perform pg_advisory_xact_lock(hashtextextended(new.despacho_id::text || anio, 0));
  select max(split_part(referencia, '/', 2)::int) into ultimo
    from public.expedientes
    where despacho_id = new.despacho_id and referencia like anio || '/%';
  new.referencia := anio || '/' || lpad((coalesce(ultimo, 0) + 1)::text, 4, '0');
  return new;
end;
$$;

create trigger expedientes_numerar before insert on public.expedientes
  for each row execute function privado.numerar_expediente();
create trigger expedientes_actualizado before update on public.expedientes
  for each row execute function privado.marcar_actualizacion();

-- Los cambios de fase quedan apuntados en la actividad.
create function privado.apuntar_fase()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  insert into public.actuaciones (despacho_id, expediente_id, tipo, texto)
  values (new.despacho_id, new.id, 'fase', 'Pasa a ' || case new.fase
    when 'estudio' then 'Estudio'
    when 'reclamacion' then 'Reclamación'
    when 'demanda' then 'Demanda'
    when 'juicio' then 'Juicio'
    when 'sentencia' then 'Sentencia'
  end);
  return null;
end;
$$;

create trigger expedientes_fase after update of fase on public.expedientes
  for each row when (old.fase is distinct from new.fase)
  execute function privado.apuntar_fase();

-- El expediente con actividad reciente sube en la lista.
create function privado.tocar_expediente()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.expedientes set titulo = titulo where id = new.expediente_id;
  return null;
end;
$$;

create trigger actuaciones_tocar after insert on public.actuaciones
  for each row execute function privado.tocar_expediente();

revoke all on function
  privado.numerar_expediente(), privado.apuntar_fase(), privado.tocar_expediente() from public;

alter table public.expedientes enable row level security;
alter table public.actuaciones enable row level security;
revoke all on public.expedientes, public.actuaciones from anon, authenticated;
grant all on public.expedientes, public.actuaciones to service_role;
grant select on public.expedientes, public.actuaciones to authenticated;
-- Ni el cliente ni la referencia se cambian después. La actividad no se edita ni se borra.
grant insert (id, cliente_id, titulo, materia, fase, estado, abierto_en, descripcion, pretension,
  contrario, procedimiento, juzgado, autos, nig, honorarios) on public.expedientes to authenticated;
grant update (titulo, materia, fase, estado, abierto_en, descripcion, pretension,
  contrario, procedimiento, juzgado, autos, nig, honorarios) on public.expedientes to authenticated;
grant insert (id, despacho_id, expediente_id, tipo, texto, fecha)
  on public.actuaciones to authenticated;

create policy "Ver los expedientes del despacho" on public.expedientes
  for select to authenticated using (despacho_id = (select privado.mi_despacho()));
create policy "Crear expedientes en el despacho" on public.expedientes
  for insert to authenticated with check (despacho_id = (select privado.mi_despacho()));
create policy "Editar los expedientes del despacho" on public.expedientes
  for update to authenticated
  using (despacho_id = (select privado.mi_despacho()))
  with check (despacho_id = (select privado.mi_despacho()));
create policy "Ver la actividad del despacho" on public.actuaciones
  for select to authenticated using (despacho_id = (select privado.mi_despacho()));
create policy "Apuntar actividad en el despacho" on public.actuaciones
  for insert to authenticated with check (despacho_id = (select privado.mi_despacho()));
