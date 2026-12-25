import "server-only";
import { getPool, withTransaction } from "@/lib/db";
import type { AddressInput } from "../schemas";
import type { Address } from "../types";

// Каждый запрос ограничен user_id: чужой адрес ведёт себя как несуществующий.

const selectAddress = `
  SELECT addresses.id, region_code AS "regionCode", regions.name AS "regionName",
         locality, street, instructions, is_default AS "isDefault"
  FROM addresses JOIN regions ON regions.code = region_code`;

const toValues = (address: AddressInput) => [
  address.regionCode,
  address.locality,
  address.street,
  address.instructions,
];

export async function listAddresses(userId: string): Promise<Address[]> {
  const { rows } = await getPool().query<Address>(
    `${selectAddress} WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC`,
    [userId],
  );
  return rows;
}

export async function findAddress(
  userId: string,
  id: string,
): Promise<Address | undefined> {
  const { rows } = await getPool().query<Address>(
    `${selectAddress} WHERE user_id = $1 AND addresses.id = $2`,
    [userId, id],
  );
  return rows[0];
}

/** Первый адрес сразу становится основным. */
export async function createAddress(
  userId: string,
  address: AddressInput,
): Promise<void> {
  await withTransaction(async (client) => {
    // Блокировка: два одновременных запроса не должны оба стать первыми.
    await client.query("SELECT 1 FROM users WHERE id = $1 FOR UPDATE", [
      userId,
    ]);
    await client.query(
      `INSERT INTO addresses
         (user_id, region_code, locality, street, instructions, is_default)
       VALUES ($1, $2, $3, $4, $5,
               NOT EXISTS (SELECT 1 FROM addresses WHERE user_id = $1))`,
      [userId, ...toValues(address)],
    );
  });
}

export async function updateAddress(
  userId: string,
  id: string,
  address: AddressInput,
): Promise<boolean> {
  const { rowCount } = await getPool().query(
    `UPDATE addresses
     SET region_code = $3, locality = $4, street = $5, instructions = $6
     WHERE user_id = $1 AND id = $2`,
    [userId, id, ...toValues(address)],
  );
  return rowCount === 1;
}

export async function deleteAddress(userId: string, id: string): Promise<void> {
  await getPool().query(
    "DELETE FROM addresses WHERE user_id = $1 AND id = $2",
    [userId, id],
  );
}

export async function setDefaultAddress(
  userId: string,
  id: string,
): Promise<void> {
  await withTransaction(async (client) => {
    await client.query("SELECT 1 FROM users WHERE id = $1 FOR UPDATE", [
      userId,
    ]);
    await client.query(
      `UPDATE addresses SET is_default = false
       WHERE user_id = $1 AND is_default
         AND EXISTS (SELECT 1 FROM addresses WHERE user_id = $1 AND id = $2)`,
      [userId, id],
    );
    await client.query(
      "UPDATE addresses SET is_default = true WHERE user_id = $1 AND id = $2",
      [userId, id],
    );
  });
}
