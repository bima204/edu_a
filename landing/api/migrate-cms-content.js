import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultsPath = path.resolve(__dirname, '../shared/site-defaults.json');
const sqlPath = path.resolve(__dirname, '../landingpageedua.sql');
const defaults = JSON.parse(fs.readFileSync(defaultsPath, 'utf8'));

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

/**
 * Isi field yang belum ada dari default, tetapi nilai yang sudah tersimpan
 * di database (termasuk string kosong dan array kosong) tidak ditimpa.
 */
function mergeMissing(defaultValue, existingValue) {
  if (existingValue === undefined) {
    return Array.isArray(defaultValue)
      ? defaultValue.map((item) => mergeMissing(item, undefined))
      : isPlainObject(defaultValue)
      ? mergeMissing(defaultValue, {})
      : defaultValue;
  }
  if (isPlainObject(defaultValue) && isPlainObject(existingValue)) {
    const out = { ...existingValue };
    for (const key of Object.keys(defaultValue)) {
      out[key] = mergeMissing(defaultValue[key], existingValue[key]);
    }
    return out;
  }
  return existingValue;
}

function escapeSql(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/'/g, "''");
}

function buildSqlSeed() {
  return `INSERT INTO \`pengaturan_situs\` (\`kunci\`, \`nilai\`) VALUES\n${Object.entries(defaults)
    .map(([key, value]) => `('${escapeSql(key)}', '${escapeSql(JSON.stringify(value))}')`)
    .join(',\n')};`;
}

async function migrateDatabase() {
  const [rows] = await pool.query('SELECT kunci, nilai FROM pengaturan_situs');
  const existingByKey = new Map();
  for (const row of rows) {
    try {
      existingByKey.set(row.kunci, JSON.parse(row.nilai));
    } catch {
      existingByKey.set(row.kunci, row.nilai);
    }
  }

  for (const [key, defaultValue] of Object.entries(defaults)) {
    const existing = existingByKey.get(key);
    let merged = mergeMissing(defaultValue, existing);

    // Logo bawaan sebelumnya hardcoded di komponen; pindahkan ke DB bila masih kosong.
    if (key === 'umum' && !String(merged?.logoUrl || '').trim()) {
      merged = { ...merged, logoUrl: defaults.umum.logoUrl };
    }

    await pool.query(
      `INSERT INTO pengaturan_situs (kunci, nilai)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)`,
      [key, JSON.stringify(merged)]
    );
    console.log(`[Migrasi] ${key}: ${existing === undefined ? 'ditambahkan' : 'diperbarui'}`);
  }
}

function updateSqlSeedFile() {
  if (!fs.existsSync(sqlPath)) return;
  const original = fs.readFileSync(sqlPath, 'utf8');
  const pattern =
    /INSERT INTO `pengaturan_situs` \(`kunci`, `nilai`\) VALUES\n[\s\S]*?;\n/;
  if (!pattern.test(original)) {
    console.warn('[Migrasi] Blok INSERT pengaturan_situs di SQL tidak ditemukan, dilewati.');
    return;
  }
  const updated = original.replace(pattern, `${buildSqlSeed()}\n`);
  fs.writeFileSync(sqlPath, updated, 'utf8');
  console.log('[Migrasi] Seed landingpageedua.sql diperbarui.');
}

async function run() {
  try {
    await migrateDatabase();
    updateSqlSeedFile();
    console.log('[Migrasi] Semua konten default CMS berhasil dipindahkan ke database.');
  } finally {
    await pool.end();
  }
}

run().catch((err) => {
  console.error('[Migrasi] Gagal:', err);
  process.exit(1);
});
