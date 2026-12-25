import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";
import { parseServerEnv } from "@/lib/env/server";

// В режиме разработки модули перезагружаются, поэтому пул хранится глобально:
// иначе каждая правка кода открывала бы новые подключения.
const globalForDb = globalThis as typeof globalThis & { dbPool?: Pool };

function createPool(): Pool {
  const { DATABASE_URL } = parseServerEnv(process.env);
  const pool = new Pool({ connectionString: DATABASE_URL });

  // Без обработчика обрыв простаивающего подключения завершил бы процесс.
  pool.on("error", (error) => {
    console.error("Обрыв простаивающего подключения к БД:", error.message);
  });

  // На Vercel закрывает простаивающие подключения до остановки функции.
  attachDatabasePool(pool);

  return pool;
}

export function getPool(): Pool {
  globalForDb.dbPool ??= createPool();
  return globalForDb.dbPool;
}
