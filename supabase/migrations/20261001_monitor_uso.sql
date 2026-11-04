-- Função auxiliar para retornar o tamanho do banco em MB
create or replace function get_db_size_mb()
returns numeric
language sql
security definer
as $$
  select round(pg_database_size(current_database())::numeric / 1024 / 1024, 2);
$$;
