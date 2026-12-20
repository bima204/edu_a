import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';
import QRCode from 'qrcode';
import pino from 'pino';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const AUTH_DIR = path.join(__dirname, '../wa_auth');

const logger = pino({ level: 'silent' });

let sock = null;
let waState = {
  status: 'disconnected', // 'disconnected' | 'connecting' | 'qr' | 'connected'
  qrDataUrl: null,
  pairingCode: null,
  connectedUser: null,
  lastError: null,
};

export function normalizeWaDigits(raw) {
  let digits = String(raw || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  if (digits.startsWith('8')) digits = '62' + digits;
  return digits;
}

export function getWaStatus() {
  return { ...waState };
}

export async function disconnectWa() {
  try {
    if (sock) {
      try {
        await sock.logout();
      } catch {
        // ignore if already closed
      }
      sock = null;
    }
    if (fs.existsSync(AUTH_DIR)) {
      fs.rmSync(AUTH_DIR, { recursive: true, force: true });
    }
  } finally {
    waState = {
      status: 'disconnected',
      qrDataUrl: null,
      pairingCode: null,
      connectedUser: null,
      lastError: null,
    };
  }
  return getWaStatus();
}

export async function connectWa({ phoneNumber = '' } = {}) {
  const cleanPhone = normalizeWaDigits(phoneNumber);

  if (waState.status === 'connected' && sock) {
    return getWaStatus();
  }

  if (sock) {
    try {
      sock.end(undefined);
    } catch {
      // ignore
    }
    sock = null;
  }

  if (!fs.existsSync(AUTH_DIR)) {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
  }

  let { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  if (waState.status === 'disconnected' && !state.creds.registered) {
    fs.rmSync(AUTH_DIR, { recursive: true, force: true });
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    const fresh = await useMultiFileAuthState(AUTH_DIR);
    state = fresh.state;
    saveCreds = fresh.saveCreds;
  }

  waState = {
    status: 'connecting',
    qrDataUrl: null,
    pairingCode: null,
    connectedUser: null,
    lastError: null,
  };

  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    logger,
    auth: state,
    printQRInTerminal: false,
    browser: Browsers.windows('Chrome'),
  });

  sock.ev.on('creds.update', saveCreds);

  let pairingRequested = false;

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      if (cleanPhone && !state.creds.registered && !pairingRequested) {
        pairingRequested = true;
        try {
          const code = await sock.requestPairingCode(cleanPhone);
          waState.status = 'qr';
          waState.pairingCode = code;
          waState.qrDataUrl = null;
        } catch (err) {
          waState.lastError = err?.message || 'Gagal meminta kode tautan WA.';
          try {
            waState.qrDataUrl = await QRCode.toDataURL(qr);
            waState.status = 'qr';
          } catch {
            // ignore
          }
        }
      } else if (!cleanPhone) {
        try {
          waState.qrDataUrl = await QRCode.toDataURL(qr);
          waState.status = 'qr';
        } catch {
          // ignore
        }
      }
    }

    if (connection === 'open') {
      const userId = sock?.user?.id || '';
      const phone = userId.split(':')[0].split('@')[0];
      waState = {
        status: 'connected',
        qrDataUrl: null,
        pairingCode: null,
        connectedUser: {
          id: userId,
          name: sock?.user?.name || 'WhatsApp Admin EduA',
          phone,
        },
        lastError: null,
      };
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = statusCode === DisconnectReason.loggedOut;
      const needsRestart =
        statusCode === DisconnectReason.restartRequired ||
        statusCode === 515 ||
        waState.status === 'connected' ||
        state.creds.registered;

      if (loggedOut) {
        if (fs.existsSync(AUTH_DIR)) {
          fs.rmSync(AUTH_DIR, { recursive: true, force: true });
        }
        sock = null;
        waState = {
          status: 'disconnected',
          qrDataUrl: null,
          pairingCode: null,
          connectedUser: null,
          lastError: 'Sesi WhatsApp keluar. Silakan hubungkan ulang.',
        };
      } else if (needsRestart) {
        // Baileys selalu memutus koneksi (kode 515 restartRequired) tepat setelah QR discan untuk menyelesaikan login
        waState.status = 'connecting';
        waState.qrDataUrl = null;
        waState.pairingCode = null;
        connectWa().catch(() => {});
      } else {
        waState.status = 'disconnected';
        waState.lastError = lastDisconnect?.error?.message || 'Koneksi WhatsApp terputus.';
      }
    }
  });

  // Wait briefly for QR or pairingCode to populate before returning
  await new Promise((r) => setTimeout(r, 1500));
  return getWaStatus();
}

export async function sendWaMessage(phone, text) {
  if (!sock || waState.status !== 'connected') {
    throw new Error('WhatsApp belum terhubung. Hubungkan nomor WA Anda terlebih dahulu.');
  }
  const digits = normalizeWaDigits(phone);
  if (!digits || digits.length < 9) {
    throw new Error('Nomor WA tidak valid');
  }
  const jid = `${digits}@s.whatsapp.net`;
  await sock.sendMessage(jid, { text });
  return { jid, digits };
}

export async function sendWaDocument(phone, buffer, fileName, caption = '') {
  if (!sock || waState.status !== 'connected') {
    throw new Error('WhatsApp belum terhubung. Hubungkan nomor WA Anda terlebih dahulu di menu Data Peserta -> WA Blast Otomatis.');
  }
  const digits = normalizeWaDigits(phone);
  if (!digits || digits.length < 9) {
    throw new Error('Nomor WA peserta tidak valid atau kosong');
  }
  const jid = `${digits}@s.whatsapp.net`;
  await sock.sendMessage(jid, {
    document: buffer,
    mimetype: 'application/pdf',
    fileName: fileName || 'Sertifikat_TOEFL_EduA.pdf',
    caption,
  });
  return { jid, digits };
}

export async function sendWaBlast(participants, examUrl, customNote = '') {
  if (!sock || waState.status !== 'connected') {
    throw new Error('WhatsApp belum terhubung. Hubungkan nomor WA Anda terlebih dahulu.');
  }

  const results = [];
  let sent = 0;
  let failed = 0;

  for (const p of participants) {
    const digits = normalizeWaDigits(p.telepon);
    if (!digits || digits.length < 9) {
      failed += 1;
      results.push({ id: p.id, nama: p.nama_lengkap, status: 'failed', reason: 'No. HP kosong / tidak valid' });
      continue;
    }

    const tokenText = p.token_akses || '-';
    const lines = [
      `Halo *${p.nama_lengkap}*,`,
      `Berikut akses ujian *EduA Exam* Anda:`,
      ``,
      `*Sesi:* ${p.nama_sesi || 'Sesi Ujian'}`,
      `*Token Pribadi:* *${tokenText}*`,
      `*Login No. HP / Email:* ${p.telepon || p.email || '-'}`,
      `*Link Ujian:* ${examUrl}`,
    ];
    if (customNote && customNote.trim()) {
      lines.push('', customNote.trim());
    }
    lines.push('', 'Silakan buka link di atas lewat browser HP/Laptop Anda dan masukkan Nama Lengkap, No. HP, serta Token Pribadi. Jangan bagikan token ke orang lain.');

    try {
      await sendWaMessage(digits, lines.join('\n'));
      sent += 1;
      results.push({ id: p.id, nama: p.nama_lengkap, phone: digits, status: 'sent' });
    } catch (err) {
      failed += 1;
      results.push({ id: p.id, nama: p.nama_lengkap, phone: digits, status: 'failed', reason: err.message });
    }

    // Safe delay between messages (1.5s)
    await new Promise((r) => setTimeout(r, 1500));
  }

  return { total: participants.length, sent, failed, results };
}
