-- Up Migration
ALTER TABLE users ADD COLUMN phone text CHECK (phone ~ '^\+[1-9][0-9]{7,14}$');
COMMENT ON COLUMN users.phone IS 'Формат E.164, например +996555123456';

-- В городе республиканского значения район и населённый пункт не нужны.
ALTER TABLE regions ADD COLUMN is_city boolean NOT NULL DEFAULT false;
UPDATE regions SET is_city = true WHERE code IN ('KG-GB', 'KG-GO');

CREATE TABLE addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  region_code text NOT NULL REFERENCES regions (code),
  district text,
  locality text,
  street text NOT NULL,
  instructions text,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX addresses_user_id_idx ON addresses (user_id);
CREATE UNIQUE INDEX addresses_one_default_idx ON addresses (user_id) WHERE is_default;

CREATE TRIGGER addresses_set_updated_at BEFORE UPDATE ON addresses
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Down Migration
DROP TABLE addresses;
ALTER TABLE regions DROP COLUMN is_city;
ALTER TABLE users DROP COLUMN phone;
