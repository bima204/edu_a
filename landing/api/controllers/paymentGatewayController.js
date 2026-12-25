import crypto from 'crypto';
import pool from '../database.js';

const MANAGEMENT_API_BASE = (process.env.MANAGEMENT_API_BASE_URL || 'http://localhost:5001').replace(/\/$/, '');

async function ensureSandboxTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS transaksi_sandbox (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id VARCHAR(80) NOT NULL UNIQUE,
      bill_id INT NULL,
      cabang_id INT NULL,
      nama_pembayar VARCHAR(150) NOT NULL,
      email VARCHAR(150) NULL,
      telepon VARCHAR(40) NULL,
      nama_paket VARCHAR(150) NULL,
      nominal DECIMAL(15, 2) NOT NULL DEFAULT 0,
      metode_pembayaran VARCHAR(50) NULL,
      url_bukti VARCHAR(255) NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'paid',
      provider VARCHAR(40) NOT NULL DEFAULT 'sandbox',
      paid_at DATETIME NULL,
      synced_to_management TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

function timingSafeMatch(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Sandbox Payment Gateway Checkout + Auto-Webhook ke EduA Management
 * POST /api/payments/sandbox/checkout
 */
export async function sandboxCheckout(req, res) {
  const {
    billId,
    cabang_id,
    nama_pembayar,
    email,
    telepon,
    nama_paket,
    nominal,
    metode_pembayaran = 'qris_dinamis',
    simulateStatus = 'paid',
    url_bukti,
  } = req.body || {};

  const uploadedProofUrl = req.file
    ? `${req.protocol}://${req.get('host')}/static/uploads/${req.file.filename}`
    : url_bukti
      ? String(url_bukti).trim()
      : null;

  const amount = Number(nominal);
  if (!nama_pembayar || !Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Nama pembayar dan nominal (> 0) wajib diisi.',
    });
  }

  const orderId = `EDUA-SBX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const status = simulateStatus === 'pending' ? 'pending' : 'paid';
  const paidAtIso = status === 'paid' ? new Date().toISOString() : null;

  try {
    await ensureSandboxTable();
    await pool
      .query('ALTER TABLE transaksi_sandbox ADD COLUMN url_bukti VARCHAR(255) NULL AFTER metode_pembayaran')
      .catch(() => {});

    await pool.query(
      `INSERT INTO transaksi_sandbox
         (order_id, bill_id, cabang_id, nama_pembayar, email, telepon, nama_paket, nominal, metode_pembayaran, url_bukti, status, provider, paid_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'sandbox', ?)`,
      [
        orderId,
        billId ? Number(billId) : null,
        cabang_id ? Number(cabang_id) : null,
        String(nama_pembayar).trim(),
        email ? String(email).trim() : null,
        telepon ? String(telepon).trim() : null,
        nama_paket ? String(nama_paket).trim() : null,
        amount,
        String(metode_pembayaran),
        uploadedProofUrl,
        status,
        status === 'paid' ? new Date() : null,
      ]
    );

    if (billId && status === 'paid') {
      await pool.query(
        `UPDATE tagihan_siswa SET status = 'lunas', dibayar_pada = NOW() WHERE id = ?`,
        [Number(billId)]
      );
    }

    // Push webhook ke EduA Management
    let syncedToManagement = false;
    let managementMessage = '';
    let studentAccount = null;
    const apiKey = process.env.LANDING_INTEGRATION_API_KEY || 'edua_landing_sync_secret_2026_change_me';

    try {
      const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/integration/landing-payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey,
        },
        body: JSON.stringify({
          order_id: orderId,
          cabang_id: cabang_id ? Number(cabang_id) : null,
          nama_pembayar: String(nama_pembayar).trim(),
          email: email ? String(email).trim() : null,
          telepon: telepon ? String(telepon).trim() : null,
          nama_paket: nama_paket ? String(nama_paket).trim() : null,
          nominal: amount,
          metode_pembayaran,
          url_bukti: uploadedProofUrl,
          status,
          provider: 'sandbox',
          paid_at: paidAtIso,
        }),
      });
      const upData = await upstream.json().catch(() => ({}));
      if (upstream.ok) {
        syncedToManagement = true;
        managementMessage = upData.message || 'Tersinkron ke EduA Management.';
        studentAccount = upData?.reconcile?.studentAccount || null;
        await pool.query('UPDATE transaksi_sandbox SET synced_to_management = 1 WHERE order_id = ?', [orderId]);
      } else {
        managementMessage = upData.message || `Management HTTP ${upstream.status}`;
      }
    } catch (pushErr) {
      managementMessage = `Management offline (${pushErr.message})`;
    }

    return res.status(201).json({
      success: true,
      order_id: orderId,
      status,
      syncedToManagement,
      managementMessage,
      studentAccount,
      message: syncedToManagement
        ? 'Pembayaran Anda berhasil dikirim! Admin kami akan segera memverifikasi bukti transfer Anda.'
        : 'Bukti pembayaran Anda sudah diterima dan tersimpan. Admin kami akan segera memverifikasinya.',
    });
  } catch (err) {
    console.error('[SANDBOX_PAY] checkout error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal memproses pembayaran sandbox.',
    });
  }
}

/**
 * Pull Sync endpoint untuk EduA Management (GET /api/integration/payments)
 */
export async function listIntegrationPayments(req, res) {
  const expectedKey = process.env.LANDING_INTEGRATION_API_KEY || '';
  const providedKey = String(req.headers['x-api-key'] || '').trim();
  if (!expectedKey || !timingSafeMatch(providedKey, expectedKey)) {
    return res.status(401).json({ success: false, message: 'X-API-Key tidak valid.' });
  }

  try {
    await ensureSandboxTable();
    const [payments] = await pool.query(
      `SELECT order_id, cabang_id, nama_pembayar, email, telepon, nama_paket,
              nominal, metode_pembayaran, url_bukti, status, provider, paid_at, created_at
       FROM transaksi_sandbox
       ORDER BY id DESC
       LIMIT 300`
    );
    return res.json({ success: true, payments });
  } catch (err) {
    console.error('[SANDBOX_PAY] listIntegrationPayments:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat riwayat pembayaran.' });
  }
}
