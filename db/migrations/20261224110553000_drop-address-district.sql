-- Up Migration
-- Район убран из формы адреса: меньше полей для покупателя.
ALTER TABLE addresses DROP COLUMN district;

-- Down Migration
ALTER TABLE addresses ADD COLUMN district text;
