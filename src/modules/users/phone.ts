const E164 = /^\+[1-9]\d{7,14}$/;
const KG_NUMBER = /^\+996\d{9}$/;

/**
 * Приводит номер к E.164. Без «+» номер считается кыргызским:
 * 0555 123 456, 555 123 456 и 996 555 123 456 дают +996555123456.
 */
export function normalizePhone(input: string): string | null {
  const compact = input.replace(/[\s()-]/g, "");
  const phone = compact.startsWith("+")
    ? compact
    : `+996${compact.replace(/^(996(?=\d{9}$)|0)/, "")}`;

  if (phone.startsWith("+996")) return KG_NUMBER.test(phone) ? phone : null;
  return E164.test(phone) ? phone : null;
}

/** +996555123456 → +996 555 123 456; номера других стран не меняет. */
export const formatPhone = (phone: string): string =>
  phone.replace(/^(\+996)(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4");
