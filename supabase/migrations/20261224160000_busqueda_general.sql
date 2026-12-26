-- Al buscar a quien llama, por ejemplo por su teléfono, salen también sus expedientes.
create view public.expedientes_buscables with (security_invoker = true) as
select
  e.id, e.referencia, e.titulo, e.materia, e.estado, e.actualizado_en, c.nombre as cliente,
  e.busqueda || ' ' || c.busqueda as busqueda
from public.expedientes e
join public.clientes c on c.id = e.cliente_id;

revoke all on public.expedientes_buscables from anon, authenticated;
grant select on public.expedientes_buscables to authenticated, service_role;
