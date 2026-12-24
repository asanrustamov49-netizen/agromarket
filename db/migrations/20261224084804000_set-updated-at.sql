-- Up Migration
CREATE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION set_updated_at() IS
  'Триггер BEFORE UPDATE для таблиц со столбцом updated_at';

-- Down Migration
DROP FUNCTION set_updated_at();
