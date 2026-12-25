import { pool } from '../database.js';
import {
  connectWa,
  disconnectWa,
  getWaStatus,
  sendWaDirect,
} from '../services/whatsappService.js';

export function waSessionStatus(_req, res) {
  return res.json(getWaStatus());
}

export async function waSessionConnect(req, res) {
  try {
    const phoneNumber = req.body?.phoneNumber || '';
    const status = await connectWa({ phoneNumber });
    return res.json(status);
  } catch (err) {
    return res.status(500).json({ message: err?.message || 'Gagal memulai koneksi WhatsApp.' });
  }
}

export async function waSessionDisconnect(_req, res) {
  try {
    const status = await disconnectWa();
    return res.json(status);
  } catch (err) {
    return res.status(500).json({ message: err?.message || 'Gagal memutuskan WhatsApp.' });
  }
}

export async function waSendDirect(req, res) {
  const { siswa_id, no_tujuan, kategori, isi_pesan } = req.body || {};
  if (!no_tujuan || !isi_pesan) {
    return res.status(400).json({ message: 'Nomor tujuan dan isi pesan wajib diisi.' });
  }
  try {
    const sent = await sendWaDirect(no_tujuan, isi_pesan, { waitMs: 800 });
    pool
      .query(
        'INSERT INTO wa_blast_logs (siswa_id, no_tujuan, kategori, isi_pesan, status_kirim) VALUES (?, ?, ?, ?, ?)',
        [siswa_id || null, sent.digits, kategori || 'UMUM', isi_pesan, 'sent']
      )
      .catch(() => {});
    return res.json({
      success: true,
      digits: sent.digits,
      message:
        sent.status === 'queued'
          ? `Pesan WhatsApp sedang dikirim ke +${sent.digits}.`
          : `Pesan WhatsApp terkirim ke +${sent.digits}.`,
    });
  } catch (err) {
    return res.status(400).json({ message: err?.message || 'Gagal mengirim pesan WhatsApp.' });
  }
}

export async function waBlastDirect(req, res) {
  const { items, kategori } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Daftar penerima blast kosong.' });
  }
  const st = getWaStatus();
  if (st.status !== 'connected') {
    return res.status(400).json({ message: 'WhatsApp belum terhubung. Silakan scan QR terlebih dahulu.' });
  }

  // Jalankan blast di background dengan jeda cepat 250ms agar UI tidak menunggu lama
  (async () => {
    for (const item of items) {
      try {
        const r = await sendWaDirect(item.no_wa, item.isi_pesan);
        pool
          .query(
            'INSERT INTO wa_blast_logs (siswa_id, no_tujuan, kategori, isi_pesan, status_kirim) VALUES (?, ?, ?, ?, ?)',
            [item.siswa_id || null, r.digits, kategori || 'BLAST', item.isi_pesan, 'sent']
          )
          .catch(() => {});
      } catch (err) {
        console.error('[WA BLAST] failed:', item.no_wa, err?.message || err);
      }
      await new Promise((r) => setTimeout(r, 250));
    }
  })().catch(() => {});

  return res.json({
    success: true,
    total: items.length,
    sent: items.length,
    failed: 0,
    message: `WA Blast cepat dimulai untuk ${items.length} siswa (diproses otomatis di latar belakang).`,
  });
}
