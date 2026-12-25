// Наполняет сайт демо-магазинами и товарами: npm run db:seed
import { readFile } from "node:fs/promises";
import { Client } from "pg";

const sql = await readFile(
  new URL("../db/seeds/demo.sql", import.meta.url),
  "utf8",
);
const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query(`BEGIN; ${sql} COMMIT;`);
  console.log("Демо-данные добавлены");
} finally {
  await client.end();
}
