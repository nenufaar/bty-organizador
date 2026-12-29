-- =============================================================================
-- Better Than Yesterday (BTY) - Borrado seguro de cuenta (Día 6)
-- Ejecutar UNA sola vez en Supabase -> SQL Editor -> New query -> Run.
--
-- Cómo protege la seguridad:
-- - No recibe ningún ID por parámetro: solo puede borrar la cuenta de auth.uid()
--   (el usuario autenticado que hizo la petición).
-- - No requiere poner la clave secreta (service_role) en el navegador ni en GitHub.
-- - Está bloqueada para usuarios anónimos (anon / public).
-- =============================================================================

create or replace function public.eliminar_mi_cuenta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'No hay sesión activa';
  end if;

  delete from public.movimientos where user_id = v_uid;
  delete from public.categorias where user_id = v_uid;
  delete from public.tareas where user_id = v_uid;
  delete from public.objetivos where user_id = v_uid;
  delete from public.perfiles where id = v_uid;
  delete from auth.users where id = v_uid;
end;
$$;

revoke all on function public.eliminar_mi_cuenta() from public, anon;
grant execute on function public.eliminar_mi_cuenta() to authenticated;
