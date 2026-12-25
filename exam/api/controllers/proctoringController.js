import pool from '../database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROCTORING_DIR = path.join(__dirname, '../static/proctoring');

let tableReady = false;
let lastCleanupAt = 0;

export async function ensureProctoringTable() {
  if (!fs.existsSync(PROCTORING_DIR)) {
    fs.mkdirSync(PROCTORING_DIR, { recursive: true });
  }
  if (tableReady) return;
  await pool.query(
    `CREATE TABLE IF NOT EXISTS \`proctoring_snapshots\` (
      \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      \`pengguna_id\` INT UNSIGNED NOT NULL,
      \`sesi_id\` INT UNSIGNED NULL,
      \`jenis\` ENUM('panorama','webcam','screen','anomaly') NOT NULL DEFAULT 'webcam',
      \`image_path\` VARCHAR(255) NOT NULL,
      \`detected_objects\` TEXT NULL,
      \`is_anomaly\` TINYINT(1) NOT NULL DEFAULT 0,
      \`catatan\` VARCHAR(255) NULL,
      \`dibuat_pada\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX \`idx_proc_user\` (\`pengguna_id\`, \`sesi_id\`),
      INDEX \`idx_proc_time\` (\`dibuat_pada\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );
  tableReady = true;
}

export async function cleanupExpiredProctoringSnapshots(force = false) {
  const now = Date.now();
  if (!force && now - lastCleanupAt < 30 * 60 * 1000) {
    return 0;
  }
  lastCleanupAt = now;

  try {
    await ensureProctoringTable();
    const [expired] = await pool.query(
      'SELECT id, image_path FROM proctoring_snapshots WHERE dibuat_pada < DATE_SUB(NOW(), INTERVAL 3 DAY)'
    );
    for (const row of expired) {
      const filename = path.basename(String(row.image_path || ''));
      const fullPath = path.join(PROCTORING_DIR, filename);
      if (filename && fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch {
          // ignore
        }
      }
    }
    if (expired.length > 0) {
      await pool.query(
        'DELETE FROM proctoring_snapshots WHERE dibuat_pada < DATE_SUB(NOW(), INTERVAL 3 DAY)'
      );
    }
    return expired.length;
  } catch (err) {
    console.error('[PROCTORING CLEANUP ERROR]', err);
    return 0;
  }
}

export async function uploadProctoringSnapshot(req, res) {
  try {
    await ensureProctoringTable();
    cleanupExpiredProctoringSnapshots(false).catch(() => {});

    const studentId = req.user?.id;
    const sesiId = req.user?.sesi_id || null;
    if (!studentId) {
      return res.status(401).json({ message: 'Sesi peserta tidak valid.' });
    }

    const { image_data, jenis, detected_objects, is_anomaly, catatan } = req.body || {};
    if (!image_data || typeof image_data !== 'string') {
      return res.status(400).json({ message: 'Data gambar wajib diisi.' });
    }

    const match = image_data.match(/^data:image\/(webp|jpeg|jpg|png);base64,(.+)$/i);
    if (!match) {
      return res.status(400).json({ message: 'Format gambar tidak valid.' });
    }

    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');

    // Limit to 350 KB max per compressed snapshot
    if (buffer.length > 350 * 1024) {
      return res.status(413).json({ message: 'Ukuran gambar melebihi batas kompresi (350 KB).' });
    }

    const allowedKinds = ['panorama', 'webcam', 'screen', 'anomaly'];
    const kind = allowedKinds.includes(jenis) ? jenis : 'webcam';
    const filename = `s${sesiId || 0}_u${studentId}_${Date.now()}_${kind}.${ext}`;
    fs.writeFileSync(path.join(PROCTORING_DIR, filename), buffer);

    const imageUrl = `/static/proctoring/${filename}`;
    const detectedStr = Array.isArray(detected_objects)
      ? JSON.stringify(detected_objects)
      : detected_objects
      ? String(detected_objects)
      : null;

    await pool.query(
      `INSERT INTO proctoring_snapshots (pengguna_id, sesi_id, jenis, image_path, detected_objects, is_anomaly, catatan)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        sesiId,
        kind,
        imageUrl,
        detectedStr,
        is_anomaly ? 1 : 0,
        catatan ? String(catatan).slice(0, 250) : null,
      ]
    );

    return res.status(201).json({
      success: true,
      image_path: imageUrl,
      size_kb: Math.round(buffer.length / 1024),
    });
  } catch (err) {
    console.error('[PROCTORING UPLOAD ERROR]', err);
    return res.status(500).json({ message: 'Gagal menyimpan snapshot pengawasan.' });
  }
}

export async function listProctoringSnapshots(req, res) {
  try {
    await ensureProctoringTable();
    await cleanupExpiredProctoringSnapshots(true);

    const { sesi_id, only_anomalies } = req.query;
    let query = `
      SELECT ps.*, p.nama_lengkap, p.telepon, p.email, COALESCE(s.nama_sesi, 'Sesi 1') AS nama_sesi
      FROM proctoring_snapshots ps
      JOIN pengguna p ON p.id = ps.pengguna_id
      LEFT JOIN sesi_ujian s ON s.id = ps.sesi_id
      WHERE 1=1
    `;
    const params = [];

    if (sesi_id && sesi_id !== 'all') {
      query += ' AND ps.sesi_id = ?';
      params.push(parseInt(sesi_id, 10));
    }
    if (only_anomalies === '1') {
      query += ' AND ps.is_anomaly = 1';
    }

    query += ' ORDER BY ps.id DESC LIMIT 120';
    const [rows] = await pool.query(query, params);

    let totalBytes = 0;
    let fileCount = 0;
    if (fs.existsSync(PROCTORING_DIR)) {
      const files = fs.readdirSync(PROCTORING_DIR);
      fileCount = files.length;
      for (const f of files) {
        try {
          totalBytes += fs.statSync(path.join(PROCTORING_DIR, f)).size;
        } catch {
          // ignore
        }
      }
    }

    return res.json({
      snapshots: rows,
      storage: {
        file_count: fileCount,
        total_size_kb: Math.round(totalBytes / 1024),
        retention_days: 3,
      },
    });
  } catch (err) {
    console.error('[PROCTORING LIST ERROR]', err);
    return res.status(500).json({ message: 'Gagal memuat data pengawasan.' });
  }
}

export async function cleanupProctoringNow(req, res) {
  try {
    await ensureProctoringTable();
    if (req.body?.all) {
      if (fs.existsSync(PROCTORING_DIR)) {
        for (const f of fs.readdirSync(PROCTORING_DIR)) {
          try {
            fs.unlinkSync(path.join(PROCTORING_DIR, f));
          } catch {
            // ignore
          }
        }
      }
      await pool.query('DELETE FROM proctoring_snapshots');
      return res.json({ deleted: 'all', message: 'Semua foto pengawasan berhasil dibersihkan.' });
    }

    const removed = await cleanupExpiredProctoringSnapshots(true);
    return res.json({
      deleted: removed,
      message: `${removed} foto pengawasan (>3 hari) berhasil dibersihkan.`,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal membersihkan foto pengawasan.' });
  }
}
