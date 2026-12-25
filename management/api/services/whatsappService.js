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
const LEGACY_AUTH_DIR = path.join(__dirname, '../wa_auth_mgmt');
const AUTH_DIR = path.join(__dirname, '../../.wa_auth_mgmt');

if (!fs.existsSync(AUTH_DIR) && fs.existsSync(LEGACY_AUTH_DIR)) {
  try {
    fs.cpSync(LEGACY_AUTH_DIR, AUTH_DIR, { recursive: true });
  } catch {
    // ignore migration error
  }
}

let cachedBaileysVersion = null;
async function getFastBaileysVersion() {
  if (cachedBaileysVersion) return cachedBaileysVersion;
  try {
    const res = await Promise.race([
      fetchLatestBaileysVersion(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 2000)),
    ]);
    if (res?.version) {
      cachedBaileysVersion = res.version;
      return cachedBaileysVersion;
    }
  } catch {
    // fallback default version
  }
  return [2, 3000, 1015901307];
}

const logger = pino({ level: 'silent' });

let sock = null;
let isConnecting = false;
let reconnectAttempts = 0;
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
        // ignore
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

export async function connectWa({ phoneNumber = '', isRetry = false } = {}) {
  const cleanPhone = normalizeWaDigits(phoneNumber);

  if (waState.status === 'connected' && sock) {
    return getWaStatus();
  }
  if (isConnecting) {
    return getWaStatus();
  }
  if (!isRetry) {
    reconnectAttempts = 0;
  }
  isConnecting = true;

  try {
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

  const version = await getFastBaileysVersion();

  sock = makeWASocket({
    version,
    logger,
    auth: state,
    printQRInTerminal: false,
    browser: Browsers.windows('Chrome'),
    syncFullHistory: false,
    shouldSyncHistoryMessage: () => false,
    markOnlineOnConnect: false,
    generateHighQualityLinkPreview: false,
    fireInitQueries: false,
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
      reconnectAttempts = 0;
      const userId = sock?.user?.id || '';
      const phone = userId.split(':')[0].split('@')[0];
      waState = {
        status: 'connected',
        qrDataUrl: null,
        pairingCode: null,
        connectedUser: {
          id: userId,
          name: sock?.user?.name || 'WhatsApp EduA Management',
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

      if (loggedOut || statusCode === 440 || statusCode === 401 || statusCode === 405) {
        if (loggedOut && fs.existsSync(AUTH_DIR)) {
          fs.rmSync(AUTH_DIR, { recursive: true, force: true });
        }
        sock = null;
        waState = {
          status: 'disconnected',
          qrDataUrl: null,
          pairingCode: null,
          connectedUser: null,
          lastError: statusCode === 440 ? 'Sesi WhatsApp dipakai di tempat lain.' : 'Sesi WhatsApp keluar. Silakan hubungkan ulang.',
        };
      } else if (needsRestart && reconnectAttempts < 2) {
        reconnectAttempts += 1;
        waState.status = 'connecting';
        waState.qrDataUrl = null;
        waState.pairingCode = null;
        setTimeout(() => {
          connectWa({ isRetry: true }).catch(() => {});
        }, 2500);
      } else {
        sock = null;
        waState = {
          status: 'disconnected',
          qrDataUrl: null,
          pairingCode: null,
          connectedUser: null,
          lastError: lastDisconnect?.error?.message || 'Koneksi WhatsApp terputus. Klik Tautkan WA untuk coba lagi.',
        };
      }
    }
  });

  await new Promise((r) => setTimeout(r, 800));
  return getWaStatus();
  } finally {
    isConnecting = false;
  }
}

export async function autoRestoreWa() {
  try {
    const credsPath = path.join(AUTH_DIR, 'creds.json');
    if (fs.existsSync(credsPath)) {
      await connectWa();
    }
  } catch {
    // ignore auto-restore error
  }
}

export async function sendWaDirect(phone, text, { waitMs = 0 } = {}) {
  if (!sock || waState.status !== 'connected') {
    throw new Error('WhatsApp belum terhubung. Silakan scan QR di panel Tautkan WhatsApp terlebih dahulu.');
  }
  const digits = normalizeWaDigits(phone);
  if (!digits || digits.length < 9) {
    throw new Error('Nomor WhatsApp tujuan tidak valid.');
  }
  const jid = `${digits}@s.whatsapp.net`;
  const sendPromise = sock.sendMessage(jid, { text: String(text || '') });

  if (waitMs > 0) {
    const outcome = await Promise.race([
      sendPromise.then(() => ({ status: 'sent' })),
      new Promise((resolve) => setTimeout(() => resolve({ status: 'queued' }), waitMs)),
    ]);
    if (outcome.status === 'queued') {
      sendPromise.catch((err) => {
        console.error(`[WA] background send to ${digits} failed:`, err?.message || err);
      });
    }
    return { jid, digits, status: outcome.status };
  }

  await sendPromise;
  return { jid, digits, status: 'sent' };
}
