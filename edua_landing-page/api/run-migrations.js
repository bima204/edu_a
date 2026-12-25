import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { getDatabaseErrorHint } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function run() {
  const sqlPath = path.resolve(__dirname, '../landingpageedua.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  const dbSocket = (process.env.DB_SOCKET || '').trim();
  const conn = await mysql.createConnection({
    ...(dbSocket
      ? { socketPath: dbSocket }
      : { host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT) || 3306 }),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? process.env.DB_PASS ?? '',
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    await conn.query(sql);
    console.log('[Migrasi] Database landingpageedua berhasil dibuat & di-seed!');
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error('[Migrasi] Gagal:', err.message);
  const hint = getDatabaseErrorHint(err);
  if (hint) console.error(hint);
  process.exit(1);
});
