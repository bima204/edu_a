import pool from '../database.js';

const TOKEN_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function randomToken(length = 6) {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += TOKEN_CHARS.charAt(Math.floor(Math.random() * TOKEN_CHARS.length));
  }
  return out;
}

export async function generateUniqueParticipantToken() {
  for (let attempt = 0; attempt < 20; attempt++) {
    const candidate = randomToken(6);
    const [[usedUser]] = await pool.query('SELECT id FROM pengguna WHERE token_akses = ? LIMIT 1', [candidate]);
    if (usedUser) continue;
    const [[usedSession]] = await pool.query('SELECT id FROM sesi_ujian WHERE token = ? LIMIT 1', [candidate]);
    if (!usedSession) return candidate;
  }
  return `${randomToken(4)}${String(Date.now()).slice(-2)}`;
}

export function generateParticipantCode() {
  return `PES-${randomToken(6)}`;
}

let schemaReady = false;
export async function ensureEduaExamSchema() {
  if (schemaReady) return;
  const statements = [
    'ALTER TABLE `pengguna` ADD COLUMN `telepon` VARCHAR(30) NULL AFTER `email`',
    'ALTER TABLE `pengguna` ADD COLUMN `alamat` TEXT NULL AFTER `telepon`',
    'ALTER TABLE `pengguna` ADD COLUMN `token_akses` VARCHAR(12) NULL AFTER `alamat`',
    'ALTER TABLE `pengguna` ADD UNIQUE KEY `uq_pengguna_token_akses` (`token_akses`)',
  ];
  for (const sql of statements) {
    try {
      await pool.query(sql);
    } catch {
      // Column or index already exists
    }
  }

  try {
    const [missing] = await pool.query(
      "SELECT id FROM pengguna WHERE peran = 'mahasiswa' AND (token_akses IS NULL OR token_akses = '')"
    );
    for (const row of missing) {
      const tok = await generateUniqueParticipantToken();
      await pool.query('UPDATE pengguna SET token_akses = ? WHERE id = ?', [tok, row.id]);
    }
  } catch {
    // Ignore if table not yet migrated
  }

  schemaReady = true;
}
