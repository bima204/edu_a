import os from 'os';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { removeActiveSession, getAllActiveSessions } from '../services/activeSessionManager.js';
import { calculateAndStoreScore } from './scoringController.js';
import { pushExamResultToManagement } from '../services/managementSync.js';
import pool from '../database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_FILE = path.join(__dirname, '../config/system_settings.json');

// Pastikan direktori config tersedia
function ensureConfigDir() {
  const dir = path.dirname(CONFIG_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Mendeteksi semua interface jaringan IPv4 pada host
export function detectNetworkInterfaces() {
  const interfaces = os.networkInterfaces();
  const results = [];

  for (const [name, addrs] of Object.entries(interfaces)) {
    if (!addrs) continue;
    for (const addr of addrs) {
      if (addr.family === 'IPv4' || addr.family === 4) {
        results.push({
          name,
          address: addr.address,
          netmask: addr.netmask,
          mac: addr.mac,
          internal: addr.internal,
          type: addr.internal ? 'loopback' : (name.toLowerCase().includes('wi-fi') || name.toLowerCase().includes('wlan') ? 'wifi' : 'ethernet')
        });
      }
    }
  }

  // Cari IP rekomendasi LAN (non-internal, dimulai dari 192.168.* atau 10.* atau 172.*)
  const lanCandidate = results.find(i => !i.internal && (i.address.startsWith('192.168.') || i.address.startsWith('10.') || i.address.startsWith('172.')));
  const defaultIp = lanCandidate ? lanCandidate.address : (results.find(i => !i.internal)?.address || '127.0.0.1');

  return { interfaces, list: results, defaultIp };
}

// Membaca pengaturan dari file JSON atau inisialisasi default
export function readStoredSettings() {
  ensureConfigDir();
  const { defaultIp } = detectNetworkInterfaces();
  const currentPort = parseInt(process.env.PORT || '5001', 10);

  const defaultSettings = {
    serverIp: defaultIp,
    serverPort: currentPort,
    offlineMode: false,
    sebEnabled: process.env.SEB_STRICT === 'true',
    blockMultiLogin: true,
    sebQuitPassword: 'qwe1234',
    audioAutoPlay: true,
    strictOnePlay: true,
    requireAudioCheck: true,
    preloadAllAudio: true,
    language: 'id',
    examFontSize: 'normal',
    examTheme: 'light',
    showQuestionGrid: true,
    compactView: false,
    updatedAt: new Date().toISOString()
  };

  if (!fs.existsSync(CONFIG_FILE)) {
    try {
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(defaultSettings, null, 2), 'utf8');
      return defaultSettings;
    } catch (e) {
      return defaultSettings;
    }
  }

  try {
    const raw = fs.readFileSync(CONFIG_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return { ...defaultSettings, ...parsed };
  } catch (err) {
    console.error('[CONFIG READ ERROR]', err);
    return defaultSettings;
  }
}

// GET /api/system/settings
export async function getSystemSettings(req, res) {
  try {
    const settings = readStoredSettings();
    const network = detectNetworkInterfaces();

    const systemInfo = {
      hostname: os.hostname(),
      platform: os.platform(),
      release: os.release(),
      nodeVersion: process.version,
      uptimeSeconds: Math.floor(os.uptime()),
      totalMemoryMB: Math.round(os.totalmem() / (1024 * 1024)),
      freeMemoryMB: Math.round(os.freemem() / (1024 * 1024)),
      cpuModel: os.cpus()[0]?.model || 'Processor Multi-Core'
    };

    return res.json({
      settings,
      networkInterfaces: network.list,
      recommendedIp: network.defaultIp,
      systemInfo
    });
  } catch (error) {
    console.error('[GET SYSTEM SETTINGS ERROR]', error);
    return res.status(500).json({ error: 'Server Error', message: error.message });
  }
}

// POST /api/system/settings
export async function saveSystemSettings(req, res) {
  try {
    const incoming = req.body;
    ensureConfigDir();
    const current = readStoredSettings();

    const updated = {
      ...current,
      serverIp: incoming.serverIp ? String(incoming.serverIp).trim() : current.serverIp,
      serverPort: incoming.serverPort ? parseInt(incoming.serverPort, 10) : current.serverPort,
      offlineMode: typeof incoming.offlineMode === 'boolean' ? incoming.offlineMode : current.offlineMode,
      sebEnabled: typeof incoming.sebEnabled === 'boolean' ? incoming.sebEnabled : current.sebEnabled,
      blockMultiLogin: typeof incoming.blockMultiLogin === 'boolean' ? incoming.blockMultiLogin : current.blockMultiLogin,
      sebQuitPassword: incoming.sebQuitPassword ? String(incoming.sebQuitPassword) : current.sebQuitPassword,
      audioAutoPlay: typeof incoming.audioAutoPlay === 'boolean' ? incoming.audioAutoPlay : current.audioAutoPlay,
      strictOnePlay: typeof incoming.strictOnePlay === 'boolean' ? incoming.strictOnePlay : current.strictOnePlay,
      requireAudioCheck: typeof incoming.requireAudioCheck === 'boolean' ? incoming.requireAudioCheck : current.requireAudioCheck,
      preloadAllAudio: typeof incoming.preloadAllAudio === 'boolean' ? incoming.preloadAllAudio : current.preloadAllAudio,
      language: incoming.language ? String(incoming.language) : current.language,
      examFontSize: incoming.examFontSize ? String(incoming.examFontSize) : current.examFontSize,
      examTheme: incoming.examTheme ? String(incoming.examTheme) : current.examTheme,
      showQuestionGrid: typeof incoming.showQuestionGrid === 'boolean' ? incoming.showQuestionGrid : current.showQuestionGrid,
      compactView: typeof incoming.compactView === 'boolean' ? incoming.compactView : current.compactView,
      updatedAt: new Date().toISOString()
    };

    fs.writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2), 'utf8');

    // Sinkronkan ke environment runtime
    process.env.SEB_STRICT = updated.sebEnabled ? 'true' : 'false';

    return res.json({
      success: true,
      message: 'Pengaturan sistem, tampilan & bahasa berhasil disimpan',
      settings: updated
    });
  } catch (error) {
    console.error('[SAVE SYSTEM SETTINGS ERROR]', error);
    return res.status(500).json({ error: 'Server Error', message: error.message });
  }
}

// GET /api/system/public-config (Dapat diakses oleh klien ujian mahasiswa)
export async function getPublicConfig(req, res) {
  try {
    const settings = readStoredSettings();
    return res.json({
      offlineMode: Boolean(settings.offlineMode),
      sebEnabled: Boolean(settings.sebEnabled),
      serverIp: settings.serverIp,
      serverPort: settings.serverPort,
      audioAutoPlay: settings.audioAutoPlay !== undefined ? Boolean(settings.audioAutoPlay) : true,
      strictOnePlay: settings.strictOnePlay !== undefined ? Boolean(settings.strictOnePlay) : true,
      requireAudioCheck: settings.requireAudioCheck !== undefined ? Boolean(settings.requireAudioCheck) : true,
      preloadAllAudio: settings.preloadAllAudio !== undefined ? Boolean(settings.preloadAllAudio) : true,
      language: settings.language || 'id',
      examFontSize: settings.examFontSize || 'normal',
      examTheme: settings.examTheme || 'light',
      showQuestionGrid: settings.showQuestionGrid !== undefined ? Boolean(settings.showQuestionGrid) : true,
      compactView: settings.compactView !== undefined ? Boolean(settings.compactView) : false,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Server Error', message: error.message });
  }
}

// GET /api/system/ping (Untuk tes latensi & konektivitas jaringan)
export async function pingSystem(req, res) {
  return res.json({
    ok: true,
    timestamp: Date.now()
  });
}

// POST /api/system/reset-session (Reset sesi mahasiswa yang terblokir multi-login)
export async function resetStudentSession(req, res) {
  try {
    const { userId, nomorInduk, email, all, resetAnswers } = req.body || {};

    if (all) {
      const active = getAllActiveSessions();
      let count = 0;
      for (const s of active) {
        if (removeActiveSession(s.nomorInduk)) count += 1;
      }
      return res.json({
        success: true,
        message: `${count} sesi login aktif berhasil direset.`,
      });
    }

    let resolvedUserId = userId ? Number(userId) : null;
    let removed = false;
    const keys = new Set();
    if (nomorInduk) keys.add(String(nomorInduk).trim());
    if (email) keys.add(String(email).trim());

    if (resolvedUserId || nomorInduk || email) {
      const [rows] = await pool.query(
        'SELECT id, nomor_induk, email FROM pengguna WHERE id = ? OR nomor_induk = ? OR email = ? LIMIT 1',
        [resolvedUserId || 0, nomorInduk || '__none__', email || '__none__']
      );
      if (rows[0]) {
        resolvedUserId = rows[0].id;
        if (rows[0].nomor_induk) keys.add(String(rows[0].nomor_induk).trim());
        if (rows[0].email) keys.add(String(rows[0].email).trim());
        keys.add(String(rows[0].id));
      }
    }

    if (keys.size === 0) {
      return res.status(400).json({ error: 'Data peserta wajib diisi' });
    }

    for (const k of keys) {
      if (removeActiveSession(k)) removed = true;
    }

    if (resetAnswers && resolvedUserId) {
      await pool.query('DELETE FROM jawaban_mahasiswa WHERE pengguna_id = ?', [resolvedUserId]);
      await pool.query('DELETE FROM hasil_ujian WHERE pengguna_id = ?', [resolvedUserId]);
      return res.json({
        success: true,
        message: 'Sesi login dan progres jawaban peserta berhasil direset. Peserta dapat memulai ujian dari awal.',
      });
    }

    return res.json({
      success: true,
      message: removed
        ? 'Sesi login peserta berhasil direset. Peserta kini dapat login kembali.'
        : 'Tidak terdapat sesi login aktif untuk peserta ini. Peserta dapat langsung melakukan login.',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

// POST /api/system/force-finish (Selesaikan ujian peserta yang terputus dan hitung skornya)
export async function forceFinishStudentExam(req, res) {
  try {
    const { userId, nomorInduk, sesiId } = req.body || {};
    const [rows] = await pool.query(
      'SELECT id, nomor_induk, email, sesi_id, nama_lengkap FROM pengguna WHERE id = ? OR nomor_induk = ? LIMIT 1',
      [userId ? Number(userId) : 0, nomorInduk || '__none__']
    );
    const student = rows[0];
    if (!student) {
      return res.status(404).json({ message: 'Data peserta tidak ditemukan.' });
    }

    const targetSesiId = sesiId ? Number(sesiId) : (student.sesi_id || 1);
    const result = await calculateAndStoreScore(student.id, targetSesiId);

    if (student.nomor_induk) removeActiveSession(student.nomor_induk);
    if (student.email) removeActiveSession(student.email);
    removeActiveSession(String(student.id));

    pushExamResultToManagement(result).catch(() => {});

    return res.json({
      success: true,
      result,
      message: `Ujian ${student.nama_lengkap} berhasil diselesaikan (Skor TOEFL: ${result.total_skor_toefl}) dan masuk ke Laporan & Skor.`,
    });
  } catch (err) {
    console.error('[FORCE FINISH ERROR]', err);
    return res.status(500).json({ message: err.message || 'Gagal menghitung skor peserta.' });
  }
}

// GET /api/system/active-sessions (Pantau sesi peserta aktif)
export async function getActiveSessionsController(req, res) {
  try {
    const sessions = getAllActiveSessions();
    return res.json(sessions);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

// GET /api/system/download-seb-config (Unduh file konfigurasi SEB siap pakai)
export async function downloadSebConfigFile(req, res) {
  try {
    const settings = readStoredSettings();
    const serverIp = settings.serverIp || 'localhost';
    
    // Tentukan port web client tempat siswa membuka antarmuka ujian
    let targetPort = 5173;
    if (req.headers.referer) {
      try {
        const refUrl = new URL(req.headers.referer);
        if (refUrl.port) targetPort = refUrl.port;
      } catch (e) {}
    } else if (process.env.NODE_ENV === 'production') {
      targetPort = settings.serverPort || 5001;
    }

    const quitPassword = settings.sebQuitPassword || 'qwe1234';
    const hashedQuitPassword = crypto.createHash('sha256').update(quitPassword).digest('hex');

    const sebXml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>originURL</key>
    <string>http://${serverIp}:${targetPort}/student/login</string>
    <key>startURL</key>
    <string>http://${serverIp}:${targetPort}/student/login</string>
    <key>quitURL</key>
    <string>http://${serverIp}:${targetPort}/student/login</string>
    <key>hashedQuitPassword</key>
    <string>${hashedQuitPassword}</string>
    <key>allowPreferencesWindow</key>
    <false/>
    <key>allowQuit</key>
    <true/>
    <key>browserWindowAllowReload</key>
    <true/>
    <key>browserWindowShowURL</key>
    <integer>0</integer>
    <key>enableAltEsc</key>
    <false/>
    <key>enableAltF4</key>
    <false/>
    <key>enableAltTab</key>
    <false/>
    <key>enableCtrlEsc</key>
    <false/>
    <key>enableEsc</key>
    <false/>
    <key>enableF1</key>
    <false/>
    <key>enableF2</key>
    <false/>
    <key>enableF3</key>
    <false/>
    <key>enableF4</key>
    <false/>
    <key>enableF5</key>
    <false/>
    <key>enablePrintScreen</key>
    <false/>
    <key>enableStartMenu</key>
    <false/>
</dict>
</plist>`;

    res.setHeader('Content-Type', 'application/seb; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="stbtoefl_exam.seb"');
    return res.send(sebXml);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * GET /api/system/backup-db
 * Menghasilkan SQL dump lengkap dari semua tabel database untuk backup mandiri
 */
export async function backupDatabase(req, res) {
  try {
    const [tables] = await pool.query('SHOW TABLES');
    let sqlDump = `-- =====================================================\n`;
    sqlDump += `-- SECURE-TOEFL CBT Database Backup\n`;
    sqlDump += `-- Generated: ${new Date().toISOString()}\n`;
    sqlDump += `-- =====================================================\n\n`;
    sqlDump += `SET FOREIGN_KEY_CHECKS = 0;\n\n`;

    for (const t of tables) {
      const tableName = Object.values(t)[0];
      const [createTableRows] = await pool.query(`SHOW CREATE TABLE \`${tableName}\``);
      const createTableSql = createTableRows[0]['Create Table'];
      
      sqlDump += `-- -----------------------------------------------------\n`;
      sqlDump += `-- Table structure for table \`${tableName}\`\n`;
      sqlDump += `-- -----------------------------------------------------\n`;
      sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
      sqlDump += `${createTableSql};\n\n`;

      const [rows] = await pool.query(`SELECT * FROM \`${tableName}\``);
      if (rows.length > 0) {
        sqlDump += `-- Dumping data for table \`${tableName}\`\n`;
        for (const row of rows) {
          const keys = Object.keys(row).map(k => `\`${k}\``).join(', ');
          const values = Object.values(row).map(val => {
            if (val === null) return 'NULL';
            if (typeof val === 'number') return val;
            if (val instanceof Date) return `'${val.toISOString().slice(0, 19).replace('T', ' ')}'`;
            return `'${String(val).replace(/'/g, "''").replace(/\\/g, '\\\\')}'`;
          }).join(', ');
          sqlDump += `INSERT INTO \`${tableName}\` (${keys}) VALUES (${values});\n`;
        }
        sqlDump += `\n`;
      }
    }

    sqlDump += `SET FOREIGN_KEY_CHECKS = 1;\n`;

    const filename = `stbtoefl_backup_${new Date().toISOString().slice(0, 10)}.sql`;
    res.setHeader('Content-Type', 'application/sql; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(sqlDump);
  } catch (err) {
    console.error('[BACKUP DB ERROR]', err);
    return res.status(500).json({ error: 'Gagal membuat backup database', message: err.message });
  }
}

/**
 * Helper membaca konfigurasi integrasi aktif (prioritas: system_settings.json -> fallback .env)
 */
export function getActiveIntegrationConfig() {
  const settings = readStoredSettings();
  const port = parseInt(process.env.PORT || '5002', 10);
  const apiKey =
    settings.integrationApiKey ||
    process.env.EDUA_MGMT_API_KEY ||
    process.env.EXAM_INTEGRATION_API_KEY ||
    '';
  const webhookUrl =
    settings.integrationWebhookUrl ||
    process.env.EDUA_MGMT_API_URL ||
    'http://localhost:5001/api/integration/exam-results';
  const pullEndpoint = `http://localhost:${port}/api/integration/results`;

  return {
    apiKey,
    webhookUrl,
    pullEndpoint,
    updatedAt: settings.integrationUpdatedAt || settings.updatedAt || null,
  };
}

// GET /api/system/integration
export async function getIntegrationConfig(req, res) {
  try {
    return res.json(getActiveIntegrationConfig());
  } catch (err) {
    console.error('[GET INTEGRATION CONFIG ERROR]', err);
    return res.status(500).json({ message: err.message });
  }
}

// POST /api/system/integration
export async function saveIntegrationConfig(req, res) {
  try {
    ensureConfigDir();
    const { apiKey, webhookUrl } = req.body || {};
    const current = readStoredSettings();

    const nextApiKey = typeof apiKey === 'string' && apiKey.trim()
      ? apiKey.trim()
      : (current.integrationApiKey || process.env.EDUA_MGMT_API_KEY || '');
    const nextWebhookUrl = typeof webhookUrl === 'string' && webhookUrl.trim()
      ? webhookUrl.trim()
      : (current.integrationWebhookUrl || process.env.EDUA_MGMT_API_URL || '');

    if (!nextApiKey) {
      return res.status(400).json({ message: 'API Key tidak boleh kosong.' });
    }

    const updated = {
      ...current,
      integrationApiKey: nextApiKey,
      integrationWebhookUrl: nextWebhookUrl,
      integrationUpdatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    fs.writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2), 'utf8');

    return res.json({
      success: true,
      message: 'Konfigurasi integrasi API berhasil disimpan dan langsung aktif.',
      config: getActiveIntegrationConfig(),
    });
  } catch (err) {
    console.error('[SAVE INTEGRATION CONFIG ERROR]', err);
    return res.status(500).json({ message: err.message });
  }
}

// POST /api/system/integration/generate-key
export async function generateIntegrationApiKey(req, res) {
  try {
    ensureConfigDir();
    const current = readStoredSettings();
    const newKey = `edua_${crypto.randomBytes(20).toString('hex')}`;

    const updated = {
      ...current,
      integrationApiKey: newKey,
      integrationUpdatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    fs.writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2), 'utf8');

    return res.json({
      success: true,
      apiKey: newKey,
      message: 'API Key baru berhasil dibuat dan langsung aktif. Salin ke EduA Management agar tetap terhubung.',
      config: getActiveIntegrationConfig(),
    });
  } catch (err) {
    console.error('[GENERATE INTEGRATION KEY ERROR]', err);
    return res.status(500).json({ message: err.message });
  }
}

