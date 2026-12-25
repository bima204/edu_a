import { pool } from '../database.js';
import {
  getLandingIntegrationConfig,
  saveLandingIntegrationConfig,
} from '../services/landingIntegrationConfig.js';
import { recordAuditLog } from '../services/auditLogger.js';

function toMysqlDateTime(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function normalizeStatus(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (['paid', 'settlement', 'capture', 'lunas', 'success'].includes(s)) return 'paid';
  if (['expired', 'expire', 'kadaluarsa'].includes(s)) return 'expired';
  if (['failed', 'deny', 'cancel', 'gagal', 'batal'].includes(s)) return 'failed';
  if (['refund', 'refunded'].includes(s)) return 'refunded';
  return 'pending';
}

function normalizePaymentPayload(body = {}) {
  const orderId = String(body.order_id ?? body.referensi ?? '').trim();
  const namaPembayar = String(body.nama_pembayar ?? body.nama_lengkap ?? body.customer_name ?? '').trim();
  const nominalRaw = body.nominal ?? body.gross_amount ?? body.amount;
  const nominal = nominalRaw !== undefined && nominalRaw !== null && nominalRaw !== '' ? Number(nominalRaw) : NaN;

  return {
    order_id: orderId,
    cabang_id: body.cabang_id ? Number(body.cabang_id) : null,
    nama_pembayar: namaPembayar,
    email: body.email ? String(body.email).trim() : null,
    telepon: body.telepon ? String(body.telepon).trim() : null,
    nama_paket: body.nama_paket ?? body.item_name ?? null,
    nominal,
    metode_pembayaran: body.metode_pembayaran ?? body.payment_type ?? null,
    url_bukti: body.url_bukti ?? body.bukti_url ?? null,
    status: normalizeStatus(body.status ?? body.transaction_status),
    provider: String(body.provider || 'midtrans').trim().toLowerCase().slice(0, 40),
    paid_at: toMysqlDateTime(body.paid_at ?? body.settlement_time),
    raw_payload: JSON.stringify(body),
  };
}

async function upsertOnlinePayment(db, data) {
  const [result] = await db.query(
    `INSERT INTO pembayaran_online (
       order_id, cabang_id, nama_pembayar, email, telepon, nama_paket,
       nominal, metode_pembayaran, status, provider, paid_at, raw_payload
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id = LAST_INSERT_ID(id),
       cabang_id = COALESCE(VALUES(cabang_id), cabang_id),
       nama_pembayar = VALUES(nama_pembayar),
       email = VALUES(email),
       telepon = VALUES(telepon),
       nama_paket = VALUES(nama_paket),
       nominal = VALUES(nominal),
       metode_pembayaran = VALUES(metode_pembayaran),
       status = VALUES(status),
       provider = VALUES(provider),
       paid_at = COALESCE(VALUES(paid_at), paid_at),
       raw_payload = VALUES(raw_payload),
       updated_at = CURRENT_TIMESTAMP`,
    [
      data.order_id,
      data.cabang_id,
      data.nama_pembayar,
      data.email,
      data.telepon,
      data.nama_paket,
      data.nominal,
      data.metode_pembayaran,
      data.status,
      data.provider,
      data.paid_at,
      data.raw_payload,
    ]
  );
  return result.insertId;
}

async function resolveAccountId(conn, cabangId, codes) {
  for (const code of codes) {
    const [[row]] = await conn.query(
      'SELECT id FROM bagan_akun WHERE cabang_id = ? AND kode_akun = ? LIMIT 1',
      [cabangId, code]
    );
    if (row?.id) return row.id;
    const [[fallback]] = await conn.query(
      'SELECT id FROM bagan_akun WHERE kode_akun = ? LIMIT 1',
      [code]
    );
    if (fallback?.id) return fallback.id;
  }
  return null;
}

async function reconcilePaidOnlinePayment(conn, onlinePaymentId, data) {
  if (data.status !== 'paid' || !(Number(data.nominal) > 0)) return { journalPosted: false };

  const [[existingJrn]] = await conn.query(
    "SELECT id FROM jurnal_umum WHERE modul_sumber = 'pembayaran_online' AND id_sumber = ? LIMIT 1",
    [String(onlinePaymentId)]
  );
  if (existingJrn) return { journalPosted: false, alreadyReconciled: true };

  let cabangId = data.cabang_id;
  if (!cabangId) {
    const [[c]] = await conn.query('SELECT id FROM cabang ORDER BY id ASC LIMIT 1');
    cabangId = c?.id ?? 1;
  }

  // 1. Cari siswa berdasarkan email / telepon, atau auto-konversi dari prospek jika ada
  let siswaRow = null;
  if (data.email || data.telepon) {
    const [sRows] = await conn.query(
      `SELECT id, cabang_id, nis, nama_lengkap, email, kode_akses_wali, status FROM siswa
       WHERE (email IS NOT NULL AND email = ?) OR (telepon IS NOT NULL AND telepon = ?)
       ORDER BY id DESC LIMIT 1`,
      [data.email || '__none__', data.telepon || '__none__']
    );
    siswaRow = sRows[0] || null;
    if (siswaRow) {
      const updates = [];
      const uParams = [];
      if (siswaRow.status !== 'aktif') {
        updates.push("status = 'aktif'");
        siswaRow.status = 'aktif';
      }
      if (!siswaRow.kode_akses_wali) {
        const genCode = '12345';
        updates.push('kode_akses_wali = ?');
        uParams.push(genCode);
        siswaRow.kode_akses_wali = genCode;
      }
      if (updates.length > 0) {
        uParams.push(siswaRow.id);
        await conn.query(`UPDATE siswa SET ${updates.join(', ')} WHERE id = ?`, uParams);
      }
      await conn.query(
        `UPDATE prospek SET tahap = 'bergabung', siswa_id = COALESCE(siswa_id, ?)
         WHERE tahap != 'bergabung' AND (siswa_id = ? OR (email IS NOT NULL AND email = ?) OR (telepon IS NOT NULL AND telepon = ?))`,
        [siswaRow.id, siswaRow.id, data.email || '__none__', data.telepon || '__none__']
      );
    }
  }

  let convertedProspekId = null;
  if (!siswaRow && (data.email || data.telepon)) {
    const [pRows] = await conn.query(
      `SELECT * FROM prospek
       WHERE tahap != 'bergabung'
         AND ((email IS NOT NULL AND email = ?) OR (telepon IS NOT NULL AND telepon = ?))
       ORDER BY id DESC LIMIT 1`,
      [data.email || '__none__', data.telepon || '__none__']
    );
    if (pRows[0]) {
      const p = pRows[0];
      const nis = `EDUA-${new Date().getFullYear().toString().slice(-2)}${String(Math.floor(1000 + Math.random() * 9000))}`;
      const kodeAksesWali = '12345';
      const [insSiswa] = await conn.query(
        `INSERT INTO siswa (cabang_id, nis, nama_lengkap, telepon, email, kode_akses_wali, status)
         VALUES (?, ?, ?, ?, ?, ?, 'aktif')`,
        [p.cabang_id || cabangId, nis, p.nama_lengkap, p.telepon, p.email, kodeAksesWali]
      );
      await conn.query("UPDATE prospek SET tahap = 'bergabung', siswa_id = ? WHERE id = ?", [
        insSiswa.insertId,
        p.id,
      ]);
      siswaRow = {
        id: insSiswa.insertId,
        cabang_id: p.cabang_id || cabangId,
        nis,
        nama_lengkap: p.nama_lengkap,
        email: p.email,
        kode_akses_wali: kodeAksesWali,
      };
      convertedProspekId = p.id;
    }
  }

  if (siswaRow?.cabang_id) cabangId = siswaRow.cabang_id;

  // 2. Lunasi tagihan terbuka siswa jika ada yang cocok
  let matchedTagihanId = null;
  if (siswaRow) {
    const [[inv]] = await conn.query(
      `SELECT id, total_tagihan, total_dibayar
       FROM tagihan
       WHERE siswa_id = ? AND status != 'lunas'
       ORDER BY id ASC LIMIT 1`,
      [siswaRow.id]
    );
    if (inv) {
      const sisa = Math.max(0, Number(inv.total_tagihan) - Number(inv.total_dibayar));
      const applied = Math.min(Number(data.nominal), sisa > 0 ? sisa : Number(data.nominal));
      const metode = ['transfer_manual', 'qris_dinamis', 'virtual_account', 'tunai'].includes(data.metode_pembayaran)
        ? data.metode_pembayaran
        : 'qris_dinamis';
      const hasProof = Boolean(data.url_bukti);
      const payStatus = hasProof ? 'menunggu' : 'terverifikasi';
      await conn.query(
        `INSERT INTO pembayaran (tagihan_id, metode, nominal, referensi_gateway, url_bukti, status, dibayar_pada)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [inv.id, metode, applied, data.order_id, data.url_bukti || null, payStatus]
      );
      if (!hasProof) {
        const newPaid = Number(inv.total_dibayar) + applied;
        const newStatus = newPaid >= Number(inv.total_tagihan) ? 'lunas' : 'sebagian';
        await conn.query('UPDATE tagihan SET total_dibayar = ?, status = ? WHERE id = ?', [
          newPaid,
          newStatus,
          inv.id,
        ]);
      }
      matchedTagihanId = inv.id;
    }
  }

  // 3. Posting Double-Entry ke Akuntansi (DEBET: Bank/Gateway, KREDIT: Pendapatan Bimbel)
  const kasCodes =
    data.metode_pembayaran === 'transfer_manual'
      ? ['1-10102', '1-10103', '1-10101']
      : ['1-10103', '1-10102', '1-10101'];
  const akunKasId = await resolveAccountId(conn, cabangId, kasCodes);
  const akunPendapatanId = await resolveAccountId(conn, cabangId, ['4-10101']);
  if (!akunKasId || !akunPendapatanId) {
    return { journalPosted: false, matchedTagihanId, convertedProspekId };
  }

  const nominal = Math.round(Number(data.nominal) * 100) / 100;
  const today = (data.paid_at || new Date().toISOString()).slice(0, 10);
  const refNo = `JRN-WEB-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;
  const ket = `Pembayaran Online ${data.order_id} — ${data.nama_pembayar}${data.nama_paket ? ` (${data.nama_paket})` : ''}`;

  const [je] = await conn.query(
    `INSERT INTO jurnal_umum
       (cabang_id, nomor_referensi, tanggal_jurnal, modul_sumber, id_sumber, keterangan, total_debet, total_kredit)
     VALUES (?, ?, ?, 'pembayaran_online', ?, ?, ?, ?)`,
    [cabangId, refNo, today, String(onlinePaymentId), ket, nominal, nominal]
  );

  await conn.query(
    'INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit, catatan) VALUES (?, ?, ?, 0, ?)',
    [je.insertId, akunKasId, nominal, `Penerimaan ${data.provider || 'gateway'} (${data.order_id})`]
  );
  await conn.query(
    'INSERT INTO detail_jurnal (jurnal_id, akun_id, debet, kredit, catatan) VALUES (?, ?, 0, ?, ?)',
    [je.insertId, akunPendapatanId, nominal, `Pendapatan web ${data.nama_paket || data.order_id}`]
  );

  return {
    journalPosted: true,
    refNo,
    matchedTagihanId,
    convertedProspekId,
    studentAccount: siswaRow
      ? {
          nis: siswaRow.nis,
          kode_akses_wali: siswaRow.kode_akses_wali,
          nama_lengkap: siswaRow.nama_lengkap,
          email: siswaRow.email,
        }
      : null,
  };
}

/**
 * Webhook Push dari Company Profile / Landing Page (Payment Gateway):
 * POST /api/integration/landing-payments
 */
export async function receiveLandingPaymentPush(req, res) {
  const data = normalizePaymentPayload(req.body);
  if (!data.order_id || !data.nama_pembayar || !Number.isFinite(data.nominal) || data.nominal < 0) {
    return res.status(400).json({
      success: false,
      message: 'Field wajib: order_id, nama_pembayar, dan nominal (angka).',
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const id = await upsertOnlinePayment(conn, data);
    const reconcile = await reconcilePaidOnlinePayment(conn, id, data);
    await conn.commit();

    return res.status(200).json({
      success: true,
      id,
      status: data.status,
      reconcile,
      message: reconcile.journalPosted
        ? `Transaksi disimpan & auto-jurnal ${reconcile.refNo} berhasil diposting.`
        : 'Transaksi pembayaran berhasil disimpan.',
    });
  } catch (err) {
    await conn.rollback();
    console.error('[LANDING_INTEGRATION] push error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menyimpan transaksi pembayaran.',
    });
  } finally {
    conn.release();
  }
}

/**
 * List transaksi pembayaran online untuk admin Management:
 * GET /api/admin/landing-payments?status=&q=
 */
export async function listAdminLandingPayments(req, res) {
  try {
    const status = String(req.query.status || '').trim().toLowerCase();
    const q = String(req.query.q || '').trim();
    const clauses = [];
    const params = [];

    if (status && ['pending', 'paid', 'expired', 'failed', 'refunded'].includes(status)) {
      clauses.push('status = ?');
      params.push(status);
    }
    if (q) {
      clauses.push('(order_id LIKE ? OR nama_pembayar LIKE ? OR email LIKE ? OR nama_paket LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [payments] = await pool.query(
      `SELECT id, order_id, cabang_id, nama_pembayar, email, telepon, nama_paket,
              nominal, metode_pembayaran, status, provider, paid_at, raw_payload, created_at, updated_at
       FROM pembayaran_online
       ${where}
       ORDER BY COALESCE(paid_at, created_at) DESC, id DESC
       LIMIT 300`,
      params
    );

    const enrichedPayments = payments.map((p) => {
      let url_bukti = null;
      try {
        const parsed = p.raw_payload ? JSON.parse(p.raw_payload) : null;
        url_bukti = parsed?.url_bukti || parsed?.bukti_url || null;
      } catch {
        url_bukti = null;
      }
      const { raw_payload, ...rest } = p;
      return { ...rest, url_bukti };
    });

    const [[summary]] = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN status = 'paid' THEN nominal ELSE 0 END), 0) AS total_lunas,
         COALESCE(SUM(CASE WHEN status = 'pending' THEN nominal ELSE 0 END), 0) AS total_pending,
         SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS count_lunas,
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS count_pending
       FROM pembayaran_online`
    );

    return res.json({
      success: true,
      payments: enrichedPayments,
      summary: {
        totalLunas: Number(summary?.total_lunas || 0),
        totalPending: Number(summary?.total_pending || 0),
        countLunas: Number(summary?.count_lunas || 0),
        countPending: Number(summary?.count_pending || 0),
      },
    });
  } catch (err) {
    console.error('[LANDING_INTEGRATION] list error:', err);
    return res.status(500).json({ message: 'Gagal memuat transaksi pembayaran online.' });
  }
}

export async function getAdminLandingIntegrationConfig(req, res) {
  try {
    const config = await getLandingIntegrationConfig(req);
    return res.json(config);
  } catch (err) {
    console.error('[LANDING_INTEGRATION] get config error:', err);
    return res.status(500).json({ message: 'Gagal memuat konfigurasi Company Profile.' });
  }
}

export async function updateAdminLandingIntegrationConfig(req, res) {
  const { apiKey, landingBaseUrl } = req.body || {};
  const cleanKey = String(apiKey ?? '').trim();
  const cleanUrl = String(landingBaseUrl ?? '').trim();

  if (!cleanKey) {
    return res.status(400).json({ message: 'API Key Company Profile wajib diisi.' });
  }
  if (!cleanUrl || !/^https?:\/\/.+/i.test(cleanUrl)) {
    return res.status(400).json({ message: 'Base URL Company Profile harus diawali http:// atau https://.' });
  }

  try {
    const config = await saveLandingIntegrationConfig({ apiKey: cleanKey, landingBaseUrl: cleanUrl });
    await recordAuditLog({
      req,
      modul: 'integrasi_landing',
      aksi: 'UBAH_KONFIG',
      tipeEntitas: 'pengaturan_aplikasi',
      keterangan: `Memperbarui konfigurasi API Company Profile (${config.landingBaseUrl})`,
    });
    return res.json({
      success: true,
      ...config,
      message: 'Konfigurasi koneksi Company Profile berhasil disimpan dan langsung aktif.',
    });
  } catch (err) {
    console.error('[LANDING_INTEGRATION] update config error:', err);
    return res.status(500).json({ message: 'Gagal menyimpan konfigurasi Company Profile.' });
  }
}

/**
 * Pull sync cadangan pembayaran dari Company Profile:
 * POST /api/admin/landing-payments/sync
 */
export async function syncAdminLandingPayments(_req, res) {
  const { landingBaseUrl: baseUrl, apiKey } = await getLandingIntegrationConfig();
  if (!apiKey) {
    return res.status(500).json({ success: false, message: 'API Key Company Profile belum dikonfigurasi.' });
  }

  try {
    const response = await fetch(`${baseUrl}/api/integration/payments`, {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      return res.status(502).json({
        success: false,
        message: `Gagal mengambil data pembayaran dari Company Profile (HTTP ${response.status}).`,
        detail: text.slice(0, 300),
      });
    }

    const payload = await response.json();
    const items = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.payments)
        ? payload.payments
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

    const conn = await pool.getConnection();
    let synced = 0;
    let skipped = 0;
    try {
      await conn.beginTransaction();
      for (const raw of items) {
        const data = normalizePaymentPayload(raw);
        if (!data.order_id || !data.nama_pembayar || !Number.isFinite(data.nominal)) {
          skipped += 1;
          continue;
        }
        const id = await upsertOnlinePayment(conn, data);
        await reconcilePaidOnlinePayment(conn, id, data);
        synced += 1;
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return res.json({
      success: true,
      synced,
      skipped,
      totalReceived: items.length,
      message: `Sinkronisasi selesai: ${synced} transaksi disimpan${skipped ? `, ${skipped} dilewati` : ''}.`,
    });
  } catch (err) {
    console.error('[LANDING_INTEGRATION] sync error:', err);
    return res.status(502).json({
      success: false,
      message: `Tidak dapat terhubung ke Company Profile (${baseUrl}).`,
    });
  }
}
