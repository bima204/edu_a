import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const dbHost = process.env.DB_HOST || 'localhost';
const dbSocket = (process.env.DB_SOCKET || '').trim();
const dbPassword = process.env.DB_PASSWORD ?? process.env.DB_PASS ?? '';
const dbName = process.env.DB_NAME || 'landingpageedua';
const dbPort = Number(process.env.DB_PORT) || 3306;

const baseConnection = {
  user: process.env.DB_USER || 'root',
  password: dbPassword,
  port: dbPort,
  ...(dbSocket ? { socketPath: dbSocket } : { host: dbHost }),
  charset: 'utf8mb4',
};

export const pool = mysql.createPool({
  ...baseConnection,
  database: dbName,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function ensureDatabaseExists() {
  const conn = await mysql.createConnection(baseConnection);
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await conn.end();
  }
}

export async function testConnection() {
  await ensureDatabaseExists();
  const conn = await pool.getConnection();
  try {
    await conn.ping();
    return true;
  } finally {
    conn.release();
  }
}

export function getDatabaseErrorHint(err) {
  const code = String(err?.code || '');
  const message = String(err?.sqlMessage || err?.message || '');

  if (
    code === 'ER_ACCESS_DENIED_NO_PASSWORD_ERROR' ||
    code === 'ER_ACCESS_DENIED_ERROR' ||
    /Access denied for user/i.test(message)
  ) {
    return [
      'Akses database ditolak. Periksa DB_USER / DB_PASSWORD / DB_SOCKET di .env.',
      'Jika memakai XAMPP di Linux, pastikan MariaDB sistem tidak memakai port 3306:',
      '  sudo systemctl stop mariadb && sudo /opt/lampp/lampp start',
      'Lalu jalankan ulang server: npm run dev:server',
    ].join('\n');
  }

  if (code === 'ECONNREFUSED' || code === 'ENOENT') {
    return [
      'Tidak bisa terhubung ke server MySQL/MariaDB.',
      `Pastikan MySQL berjalan di ${dbSocket ? `socket ${dbSocket}` : `${dbHost}:${dbPort}`} dan kredensial di .env benar.`,
    ].join('\n');
  }

  if (code === 'ER_BAD_DB_ERROR') {
    return `Database "${dbName}" belum ada. Jalankan migrasi: npm run migrate`;
  }

  if (code === 'ER_DBACCESS_DENIED_ERROR') {
    return `User database tidak punya akses ke database "${dbName}". Berikan hak akses atau periksa DB_USER di .env.`;
  }

  return '';
}

export default pool;
