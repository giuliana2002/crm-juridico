-- La consulta diaria de `/api/cron/activo`. No lee ni cambia ningún dato.
create function public.latido()
returns timestamptz
language sql
volatile
set search_path = ''
as $$ select now(); $$;

revoke all on function public.latido() from public, anon, authenticated;
grant execute on function public.latido() to anon;
