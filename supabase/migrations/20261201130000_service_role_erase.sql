-- El borrado a los 30 días lo corre pg_cron, y también el servidor en las pruebas (FR-ACC-07).
grant execute on function public.erase_deleted_accounts() to service_role;
