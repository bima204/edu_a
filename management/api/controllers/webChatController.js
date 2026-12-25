import { pool } from '../database.js';
import { getWaStatus, sendWaDirect } from '../services/whatsappService.js';

let tablesReady = false;
async function ensureWebChatTables() {
  if (tablesReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS web_chat_sessions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      cabang_id INT NOT NULL DEFAULT 1,
      visitor_token VARCHAR(80) NOT NULL UNIQUE,
      nama_pengunjung VARCHAR(120) NOT NULL DEFAULT 'Pengunjung Web',
      no_wa VARCHAR(40) NULL,
      status ENUM('ai_mode', 'waiting_admin', 'admin_replied', 'closed') NOT NULL DEFAULT 'ai_mode',
      last_message_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS web_chat_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      session_id INT NOT NULL,
      sender ENUM('visitor', 'ai', 'admin') NOT NULL,
      message TEXT NOT NULL,
      msg_type VARCHAR(30) NOT NULL DEFAULT 'text',
      reply_to_sender VARCHAR(40) NULL,
      reply_to_text VARCHAR(255) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_session_created (session_id, created_at),
      CONSTRAINT fk_wcm_session FOREIGN KEY (session_id) REFERENCES web_chat_sessions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  await pool
    .query('ALTER TABLE web_chat_messages ADD COLUMN reply_to_sender VARCHAR(40) NULL, ADD COLUMN reply_to_text VARCHAR(255) NULL')
    .catch(() => {});
  await pool
    .query("ALTER TABLE web_chat_messages ADD COLUMN msg_type VARCHAR(30) NOT NULL DEFAULT 'text'")
    .catch(() => {});
  tablesReady = true;
}

async function generateEduAiReply(rawText) {
  const q = String(rawText || '').toLowerCase();

  const [programs] = await pool
    .query('SELECT nama FROM program_belajar WHERE status_aktif = 1 ORDER BY id ASC')
    .catch(() => [[]]);
  const [cabangRows] = await pool
    .query('SELECT nama, alamat, telepon FROM cabang WHERE status_aktif = 1 ORDER BY id ASC')
    .catch(() => [[]]);

  if (/halo|hai|hi|pagi|siang|sore|malam|assalam/i.test(q) && q.length < 25) {
    return (
      'Halo! Selamat datang di EduA English Course Indonesia. Saya Asisten Layanan EduA.\n\n' +
      'Ada yang bisa saya bantu seputar program belajar, biaya/tarif, jadwal kelas, atau cara daftar? ' +
      'Jika ingin berkonsultasi langsung dengan tim akademik kami, silakan klik tombol "Hubungkan ke Tim EduA" di bawah.'
    );
  }

  if (/harga|biaya|tarif|bayar|paket|berapa|spp|privat|reguler/i.test(q)) {
    return (
      'Berikut ringkasan tarif kelas EduA Indonesia (per 8x pertemuan):\n' +
      '• Anak 4–6 Tahun: Reguler Rp275.000 | Privat Rp625.000\n' +
      '• SD: Reguler Rp245.000 | Privat Rp625.000\n' +
      '• SMP: Reguler Rp275.000 | Privat Rp750.000\n' +
      '• SMA: Reguler Rp375.000/bln | Privat Rp815.000\n' +
      '• Conversation SMP/SMA (Sabtu): Rp100.000/bln\n' +
      '• Dewasa: Reguler mulai Rp595.000 | Privat 1 Siswa mulai Rp1.050.000\n\n' +
      'Tersedia juga diskon pendaftaran berdua! Ingin dibantu hitungkan untuk jenjang apa?'
    );
  }

  if (/program|kelas|materi|english|matematika|tka|toefl|conversation/i.test(q)) {
    const list = programs.length
      ? programs.map((p) => `• ${p.nama}`).join('\n')
      : '• General English\n• English for Specific Purpose\n• English for Teenagers\n• English for Children\n• Matematika SD & SMP\n• Persiapan TKA SD & SMP';
    return (
      `Program kelas yang dibuka di EduA Indonesia:\n${list}\n\n` +
      'Dilengkapi Free Screening Class / Pre-Test, materi Cambridge & Pearson Australia, fasilitas audio-video lengkap, serta bebas request jam & materi untuk kelas Private.'
    );
  }

  if (/jadwal|jam|hari|kapan|waktu|buka/i.test(q)) {
    return (
      'Pilihan jam kelas reguler di EduA tersedia pada pukul:\n' +
      '• 13.00 WIB\n• 14.30 WIB\n• 16.00 WIB\n• 18.30 WIB\n\n' +
      'Untuk kelas Conversation SMP & SMA dilaksanakan setiap hari Sabtu. Khusus kelas Private, jadwal bisa disesuaikan sesuai kebutuhan.'
    );
  }

  if (/alamat|lokasi|dimana|di mana|kantor|cabang|maps|wa|whatsapp|kontak|hubungi/i.test(q)) {
    const cabangInfo = cabangRows.length
      ? cabangRows.map((c) => `• ${c.nama}: ${c.alamat || '-'} (${c.telepon || '-'})`).join('\n')
      : '• EduA Indonesia - Pusat: Komplek Masjid Al Huda, Jl. Almunawaroh Gg. Suroyudho, Kutabanjarnegara, Banjarnegara 53415';
    return (
      `Lokasi cabang EduA Indonesia:\n${cabangInfo}\n\n` +
      'Kontak resmi WhatsApp Admin: +62 877-0525-8885.'
    );
  }

  if (/daftar|registrasi|gabung|screening|tes/i.test(q)) {
    return (
      'Cara mendaftar di EduA sangat mudah:\n' +
      '1. Klik menu Daftar Sekarang di website (/daftar), lalu pilih program & cabang.\n' +
      '2. Setelah daftar, Anda langsung mendapat akses Portal Siswa dan jadwal Free Screening Class / Konsultasi.\n\n' +
      'Ingin dibantu langsung oleh tim kami untuk penempatan kelas? Klik "Hubungkan ke Tim EduA" di bawah.'
    );
  }

  return (
    'Terima kasih telah menghubungi EduA Indonesia! Pesan Anda sudah kami terima.\n\n' +
    'Jika pertanyaan Anda memerlukan pengecekan khusus dari tim akademik/admin (seperti ketersediaan jadwal, penyesuaian jam, atau konfirmasi pembayaran), ' +
    'silakan klik "Hubungkan ke Tim EduA" agar tim kami segera membalas langsung.'
  );
}

export async function postPublicChatMessage(req, res) {
  const { visitor_token, nama_pengunjung, no_wa, message, request_admin, reply_to_sender, reply_to_text } = req.body || {};
  const token = String(visitor_token || '').trim().slice(0, 80);
  const text = String(message || '').trim();
  const rSender = reply_to_sender ? String(reply_to_sender).trim().slice(0, 40) : null;
  const rText = reply_to_text ? String(reply_to_text).replace(/\*\*/g, '').trim().slice(0, 220) : null;

  if (!token || !text) {
    return res.status(400).json({ success: false, message: 'Token pengunjung dan pesan wajib diisi.' });
  }

  try {
    await ensureWebChatTables();
    let [[session]] = await pool.query('SELECT * FROM web_chat_sessions WHERE visitor_token = ? LIMIT 1', [token]);

    const cleanName = String(nama_pengunjung || '').trim() || session?.nama_pengunjung || 'Pengunjung Web';
    const cleanWa = String(no_wa || '').trim() || session?.no_wa || null;

    if (!session) {
      const [ins] = await pool.query(
        `INSERT INTO web_chat_sessions (cabang_id, visitor_token, nama_pengunjung, no_wa, status, last_message_at)
         VALUES (1, ?, ?, ?, ?, NOW())`,
        [token, cleanName, cleanWa, request_admin ? 'waiting_admin' : 'ai_mode']
      );
      [[session]] = await pool.query('SELECT * FROM web_chat_sessions WHERE id = ? LIMIT 1', [ins.insertId]);
    } else {
      const nextStatus = request_admin
        ? 'waiting_admin'
        : session.status === 'closed'
          ? 'ai_mode'
          : session.status;
      await pool.query(
        `UPDATE web_chat_sessions
         SET nama_pengunjung = ?, no_wa = COALESCE(?, no_wa), status = ?, last_message_at = NOW()
         WHERE id = ?`,
        [cleanName, cleanWa, nextStatus, session.id]
      );
      session.status = nextStatus;
    }

    await pool.query(
      'INSERT INTO web_chat_messages (session_id, sender, message, reply_to_sender, reply_to_text) VALUES (?, ?, ?, ?, ?)',
      [session.id, 'visitor', text, rSender, rText]
    );

    let replyMessage = null;
    let replySender = null;

    if (request_admin) {
      replySender = 'ai';
      replyMessage =
        `Terima kasih ${cleanName}! Pesan Anda sudah diteruskan ke Tim Admin EduA. ` +
        'Admin kami akan segera membalas langsung di chat ini' +
        (cleanWa ? ` (dan/atau ke WhatsApp ${cleanWa})` : '') +
        '.';
    } else if (session.status === 'ai_mode') {
      replySender = 'ai';
      replyMessage = await generateEduAiReply(text);
    }

    if (replyMessage) {
      await pool.query(
        'INSERT INTO web_chat_messages (session_id, sender, message) VALUES (?, ?, ?)',
        [session.id, replySender, replyMessage]
      );
    }

    const [messages] = await pool.query(
      'SELECT id, sender, message, msg_type, reply_to_sender, reply_to_text, created_at FROM web_chat_messages WHERE session_id = ? ORDER BY id ASC',
      [session.id]
    );

    return res.json({
      success: true,
      session: {
        id: session.id,
        status: session.status,
        nama_pengunjung: cleanName,
        no_wa: cleanWa,
      },
      messages,
    });
  } catch (err) {
    console.error('[WEB_CHAT] postPublicChatMessage:', err);
    return res.status(500).json({ success: false, message: 'Gagal memproses pesan chat.' });
  }
}

export async function getPublicChatHistory(req, res) {
  const token = String(req.query.visitor_token || '').trim().slice(0, 80);
  if (!token) {
    return res.json({ success: true, session: null, messages: [] });
  }
  try {
    await ensureWebChatTables();
    const [[session]] = await pool.query('SELECT * FROM web_chat_sessions WHERE visitor_token = ? LIMIT 1', [token]);
    if (!session) {
      return res.json({ success: true, session: null, messages: [] });
    }
    const [messages] = await pool.query(
      'SELECT id, sender, message, msg_type, reply_to_sender, reply_to_text, created_at FROM web_chat_messages WHERE session_id = ? ORDER BY id ASC',
      [session.id]
    );
    return res.json({
      success: true,
      session: {
        id: session.id,
        status: session.status,
        nama_pengunjung: session.nama_pengunjung,
        no_wa: session.no_wa,
      },
      messages,
    });
  } catch (err) {
    console.error('[WEB_CHAT] getPublicChatHistory:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat riwayat chat.' });
  }
}

export async function listWebChatSessions(_req, res) {
  try {
    await ensureWebChatTables();
    const [rows] = await pool.query(
      `SELECT s.*,
              (SELECT m.message FROM web_chat_messages m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) AS last_message,
              (SELECT m.sender FROM web_chat_messages m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) AS last_sender
       FROM web_chat_sessions s
       ORDER BY FIELD(s.status, 'waiting_admin', 'admin_replied', 'ai_mode', 'closed'), s.last_message_at DESC
       LIMIT 100`
    );
    const waitingCount = rows.filter((r) => r.status === 'waiting_admin').length;
    return res.json({ sessions: rows, waitingCount });
  } catch (err) {
    console.error('[WEB_CHAT] listSessions:', err);
    return res.status(500).json({ message: 'Gagal memuat daftar chat web.' });
  }
}

export async function getWebChatMessages(req, res) {
  const id = Number(req.params.id);
  try {
    await ensureWebChatTables();
    const [[session]] = await pool.query('SELECT * FROM web_chat_sessions WHERE id = ? LIMIT 1', [id]);
    if (!session) return res.status(404).json({ message: 'Sesi chat tidak ditemukan.' });

    const [messages] = await pool.query(
      'SELECT id, sender, message, msg_type, reply_to_sender, reply_to_text, created_at FROM web_chat_messages WHERE session_id = ? ORDER BY id ASC',
      [id]
    );
    return res.json({ session, messages });
  } catch (err) {
    console.error('[WEB_CHAT] getMessages:', err);
    return res.status(500).json({ message: 'Gagal memuat percakapan.' });
  }
}

export async function replyWebChatSession(req, res) {
  const id = Number(req.params.id);
  const text = String(req.body?.message || '').trim();
  const alsoSendWa = Boolean(req.body?.send_wa);
  const rSender = req.body?.reply_to_sender ? String(req.body.reply_to_sender).trim().slice(0, 40) : null;
  const rText = req.body?.reply_to_text ? String(req.body.reply_to_text).replace(/\*\*/g, '').trim().slice(0, 220) : null;

  if (!text) return res.status(400).json({ message: 'Pesan balasan wajib diisi.' });

  try {
    await ensureWebChatTables();
    const [[session]] = await pool.query('SELECT * FROM web_chat_sessions WHERE id = ? LIMIT 1', [id]);
    if (!session) return res.status(404).json({ message: 'Sesi chat tidak ditemukan.' });

    await pool.query(
      'INSERT INTO web_chat_messages (session_id, sender, message, reply_to_sender, reply_to_text) VALUES (?, ?, ?, ?, ?)',
      [id, 'admin', text, rSender, rText]
    );
    await pool.query("UPDATE web_chat_sessions SET status = 'admin_replied', last_message_at = NOW() WHERE id = ?", [id]);

    let waNotice = '';
    if (alsoSendWa && session.no_wa) {
      const waStatus = getWaStatus();
      if (waStatus.status === 'connected') {
        try {
          await sendWaDirect(session.no_wa, text, { waitMs: 800 });
          waNotice = ` + terkirim ke WA (${session.no_wa})`;
        } catch (waErr) {
          waNotice = ` (WA gagal: ${waErr?.message || 'error'})`;
        }
      } else {
        waNotice = ' (WA belum terhubung, balasan tetap tampil di web)';
      }
    }

    const [messages] = await pool.query(
      'SELECT id, sender, message, msg_type, reply_to_sender, reply_to_text, created_at FROM web_chat_messages WHERE session_id = ? ORDER BY id ASC',
      [id]
    );
    return res.json({
      success: true,
      message: `Balasan terkirim ke pengunjung web${waNotice}.`,
      messages,
    });
  } catch (err) {
    console.error('[WEB_CHAT] replySession:', err);
    return res.status(500).json({ message: 'Gagal mengirim balasan.' });
  }
}

export async function closeWebChatSession(req, res) {
  const id = Number(req.params.id);
  try {
    await ensureWebChatTables();
    await pool.query("UPDATE web_chat_sessions SET status = 'closed', last_message_at = NOW() WHERE id = ?", [id]);
    await pool.query('INSERT INTO web_chat_messages (session_id, sender, message) VALUES (?, ?, ?)', [
      id,
      'admin',
      'Sesi live chat telah diakhiri oleh Admin EduA. Terima kasih telah menghubungi kami! Jika ada pertanyaan lain, Anda dapat mengirim pesan kembali kapan saja.',
    ]);
    const [messages] = await pool.query(
      'SELECT id, sender, message, msg_type, reply_to_sender, reply_to_text, created_at FROM web_chat_messages WHERE session_id = ? ORDER BY id ASC',
      [id]
    );
    return res.json({ message: 'Sesi live chat telah diakhiri.', messages });
  } catch {
    return res.status(500).json({ message: 'Gagal mengakhiri sesi chat.' });
  }
}

export async function requestMoveToWa(req, res) {
  const id = Number(req.params.id);
  try {
    await ensureWebChatTables();
    const [[session]] = await pool.query('SELECT * FROM web_chat_sessions WHERE id = ? LIMIT 1', [id]);
    if (!session) return res.status(404).json({ message: 'Sesi chat tidak ditemukan.' });
    if (!session.no_wa) {
      return res.status(400).json({ message: 'Pengunjung belum mencantumkan nomor WhatsApp.' });
    }

    await pool.query(
      "UPDATE web_chat_messages SET msg_type = 'text' WHERE session_id = ? AND msg_type = 'wa_consent_request'",
      [id]
    );
    await pool.query(
      "INSERT INTO web_chat_messages (session_id, sender, message, msg_type) VALUES (?, 'admin', ?, 'wa_consent_request')",
      [
        id,
        `Halo ${session.nama_pengunjung || 'Kak'}, Admin EduA mengajak Anda untuk melanjutkan konsultasi secara langsung melalui WhatsApp (${session.no_wa}). Apakah Anda setuju untuk berpindah ke WhatsApp sekarang?`,
      ]
    );
    await pool.query("UPDATE web_chat_sessions SET status = 'admin_replied', last_message_at = NOW() WHERE id = ?", [id]);

    const [messages] = await pool.query(
      'SELECT id, sender, message, msg_type, reply_to_sender, reply_to_text, created_at FROM web_chat_messages WHERE session_id = ? ORDER BY id ASC',
      [id]
    );
    return res.json({
      success: true,
      message: 'Permintaan pindah ke WhatsApp telah dikirim ke pengunjung.',
      messages,
    });
  } catch (err) {
    console.error('[WEB_CHAT] requestMoveToWa:', err);
    return res.status(500).json({ message: 'Gagal mengajukan pindah ke WhatsApp.' });
  }
}

export async function respondWaConsent(req, res) {
  const token = String(req.body?.visitor_token || '').trim().slice(0, 80);
  const agree = Boolean(req.body?.agree);
  if (!token) return res.status(400).json({ success: false, message: 'Token pengunjung tidak valid.' });

  try {
    await ensureWebChatTables();
    const [[session]] = await pool.query('SELECT * FROM web_chat_sessions WHERE visitor_token = ? LIMIT 1', [token]);
    if (!session) return res.status(404).json({ success: false, message: 'Sesi chat tidak ditemukan.' });

    await pool.query(
      "UPDATE web_chat_messages SET msg_type = 'text' WHERE session_id = ? AND msg_type = 'wa_consent_request'",
      [session.id]
    );

    await pool.query('INSERT INTO web_chat_messages (session_id, sender, message) VALUES (?, ?, ?)', [
      session.id,
      'visitor',
      agree ? 'Iya, saya setuju lanjut via WhatsApp.' : 'Tidak, saya pilih tetap di chat web saja.',
    ]);

    let sysReply = 'Baik, konsultasi tetap dilanjutkan di chat web ini. Silakan sampaikan pertanyaan Anda ya.';
    if (agree) {
      if (session.no_wa) {
        const waStatus = getWaStatus();
        if (waStatus.status === 'connected') {
          try {
            const waText =
              `Halo ${session.nama_pengunjung || 'Kak'}, saya Admin EduA Indonesia. ` +
              'Melanjutkan konsultasi Anda dari live chat website. Ada yang bisa kami bantu lebih lanjut?';
            await sendWaDirect(session.no_wa, waText, { waitMs: 1200 });
            sysReply = `Terima kasih! Sistem EduA telah otomatis mengirimkan pesan ke WhatsApp Anda (${session.no_wa}). Silakan cek WhatsApp untuk melanjutkan percakapan.`;
          } catch (waErr) {
            console.error('[WEB_CHAT] sendWaDirect consent error:', waErr);
            sysReply = `Persetujuan tercatat, namun pengiriman pesan WA otomatis sedang terkendala. Tim Admin EduA akan segera menghubungi nomor ${session.no_wa} secara manual.`;
          }
        } else {
          sysReply = `Persetujuan tercatat! Tim Admin EduA akan segera menghubungi Anda melalui WhatsApp di nomor ${session.no_wa}.`;
        }
      } else {
        sysReply = 'Persetujuan tercatat, namun nomor WhatsApp Anda belum tersedia di sesi ini.';
      }
    }

    await pool.query('INSERT INTO web_chat_messages (session_id, sender, message) VALUES (?, ?, ?)', [
      session.id,
      'admin',
      sysReply,
    ]);
    await pool.query('UPDATE web_chat_sessions SET last_message_at = NOW() WHERE id = ?', [session.id]);

    const [messages] = await pool.query(
      'SELECT id, sender, message, msg_type, reply_to_sender, reply_to_text, created_at FROM web_chat_messages WHERE session_id = ? ORDER BY id ASC',
      [session.id]
    );
    return res.json({ success: true, messages });
  } catch (err) {
    console.error('[WEB_CHAT] respondWaConsent:', err);
    return res.status(500).json({ success: false, message: 'Gagal memproses pilihan Anda.' });
  }
}
