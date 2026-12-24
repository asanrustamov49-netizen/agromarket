import "server-only";
import { getPool } from "@/lib/db";
import type { Region } from "../types";

export async function listRegions(): Promise<Region[]> {
  const { rows } = await getPool().query<Region>(
    `SELECT code, name, is_city AS "isCity" FROM regions ORDER BY sort_order`,
  );
  return rows;
}

export async function findRegion(code: string): Promise<Region | undefined> {
  const { rows } = await getPool().query<Region>(
    `SELECT code, name, is_city AS "isCity" FROM regions WHERE code = $1`,
    [code],
  );
  return rows[0];
}
