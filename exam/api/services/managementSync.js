import pool from '../database.js';
import { getActiveIntegrationConfig } from '../controllers/systemController.js';

/**
 * Format baris hasil ujian DB menjadi payload kontrak integrasi EduA Management.
 */
export function formatExamResultPayload(row) {
  return {
    nomor_induk: String(row.nomor_induk || ''),
    nama_lengkap: String(row.nama_lengkap || ''),
    email: row.email || null,
    sesi_id: row.sesi_id !== null && row.sesi_id !== undefined ? Number(row.sesi_id) : 1,
    nama_sesi: row.nama_sesi || 'Sesi 1',
    skor_mentah: {
      listening: Number(row.benar_listening || 0),
      structure: Number(row.benar_structure || 0),
      reading: Number(row.benar_reading || 0),
    },
    skala_listening: Number(row.skala_listening || 0),
    skala_structure: Number(row.skala_structure || 0),
    skala_reading: Number(row.skala_reading || 0),
    total_skor_toefl: Number(row.total_skor_toefl || 0),
    level_cefr: row.level_cefr || null,
    submitted_at: row.selesai_pada
      ? new Date(row.selesai_pada).toISOString()
      : new Date().toISOString(),
  };
}

/**
 * Kirim otomatis (Webhook Push) hasil ujian 1 peserta ke EduA Management.
 * Bersifat non-blocking: tidak menggagalkan submit ujian jika Management sedang offline.
 */
export async function pushExamResultToManagement(studentId, sesiId) {
  const { webhookUrl: targetUrl, apiKey } = getActiveIntegrationConfig();

  if (!targetUrl || !apiKey) {
    console.warn('[MGMT SYNC] Dilewati: EDUA_MGMT_API_URL atau EDUA_MGMT_API_KEY belum diset di .env');
    return { skipped: true };
  }

  try {
    const [rows] = await pool.query(
      `SELECT h.*, p.nomor_induk, p.nama_lengkap, p.email,
              COALESCE(s.nama_sesi, 'Sesi 1') AS nama_sesi,
              COALESCE(h.sesi_id, p.sesi_id, 1) AS sesi_id
       FROM hasil_ujian h
       JOIN pengguna p ON h.pengguna_id = p.id
       LEFT JOIN sesi_ujian s ON (h.sesi_id = s.id OR (h.sesi_id IS NULL AND p.sesi_id = s.id))
       WHERE h.pengguna_id = ? AND h.sesi_id = ?
       LIMIT 1`,
      [studentId, sesiId]
    );

    if (rows.length === 0) {
      console.warn(`[MGMT SYNC] Data hasil_ujian tidak ditemukan untuk pengguna_id=${studentId}, sesi_id=${sesiId}`);
      return { skipped: true };
    }

    const payload = formatExamResultPayload(rows[0]);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        console.error(`[MGMT SYNC] Gagal push ke EduA Management (HTTP ${response.status}): ${errText}`);
        return { success: false, status: response.status };
      }

      const data = await response.json().catch(() => ({}));
      console.log(`[MGMT SYNC] Berhasil push hasil ${payload.nomor_induk} (skor ${payload.total_skor_toefl}) → Management id=${data.id ?? '-'}`);
      return { success: true, data };
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (err) {
    console.error(`[MGMT SYNC] Error koneksi ke EduA Management: ${err.message}`);
    return { success: false, error: err.message };
  }
}
