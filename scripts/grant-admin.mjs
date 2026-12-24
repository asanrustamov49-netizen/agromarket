// Назначает администратора: npm run admin:grant -- email@example.com
import { Client } from "pg";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Укажите email: npm run admin:grant -- email@example.com");
  process.exit(1);
}

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const { rowCount } = await client.query(
    `UPDATE users SET role = 'admin'
     WHERE email = $1 AND email_verified AND NOT is_blocked`,
    [email],
  );
  if (rowCount === 0) {
    console.error("Нет активного пользователя с таким подтверждённым email");
    process.exitCode = 1;
  } else {
    console.log(`Администратор назначен: ${email}`);
  }
} finally {
  await client.end();
}
