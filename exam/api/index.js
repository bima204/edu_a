import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Import Middleware Keamanan
import { verifySebHeader } from './middleware/sebSecurity.js';
import { verifyProctorToken } from './middleware/authProctor.js';
import { verifyStudentToken } from './middleware/authStudent.js';
import { verifyIntegrationApiKey } from './middleware/integrationApiKey.js';

// Import Controller Logika Bisnis
import { loginStudent, loginProctor } from './controllers/authController.js';
import { getSessions, createSession, toggleSessionStatus, deleteSession, broadcastTokenEmail, getDashboardStats } from './controllers/sessionController.js';
import { getQuestions, createQuestion, getPassages, createPassage, handleAudioUpload, getAudioFiles, deleteAudioFile, clearAllAudioFiles, generateTtsAudio, setMasterAudio, updateQuestion, deleteQuestion, batchDeleteQuestions, updatePassage, deletePassage, downloadWordTemplate, importQuestionsFromWord } from './controllers/questionController.js';
import { prefetchQuestions, syncAnswers, submitExam } from './controllers/examController.js';
import {
  uploadProctoringSnapshot,
  listProctoringSnapshots,
  cleanupProctoringNow,
} from './controllers/proctoringController.js';
import { getStudentScore, getScoreRecap, deleteScoreRecord, getIntegrationResults } from './controllers/scoringController.js';
import { 
  getSystemSettings, 
  saveSystemSettings, 
  getPublicConfig, 
  pingSystem, 
  resetStudentSession, 
  forceFinishStudentExam,
  getActiveSessionsController, 
  downloadSebConfigFile,
  backupDatabase,
  getIntegrationConfig,
  saveIntegrationConfig,
  generateIntegrationApiKey
} from './controllers/systemController.js';

import pool from './database.js';
import {
  ensureEduaExamSchema,
  generateUniqueParticipantToken,
  generateParticipantCode,
} from './services/participantToken.js';
import {
  getWaStatus,
  connectWa,
  disconnectWa,
  sendWaBlast,
  sendWaDocument,
} from './services/whatsappService.js';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
const PORT = process.env.PORT || 5001;

app.use((_req, res, next) => {
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https: wss: ws:; frame-ancestors 'self';"
  );
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static Assets Handler (Media Audio MP3 & Sertifikat PDF)
app.use('/static', express.static(path.join(__dirname, 'static')));

// ============================================================
// 1. ROUTE AUTENTIKASI
// ============================================================
app.post('/api/auth/login-student', verifySebHeader, loginStudent);
app.post('/api/auth/login-proctor', loginProctor);

// ============================================================
// 2. ROUTE MANAJEMEN SESI UJIAN (Portal Pengawas)
// ============================================================
app.get('/api/dashboard/stats', verifyProctorToken, getDashboardStats);
app.get('/api/sessions', verifyProctorToken, getSessions);
app.post('/api/sessions', verifyProctorToken, createSession);
app.patch('/api/sessions/:id/status', verifyProctorToken, toggleSessionStatus);
app.delete('/api/sessions/:id', verifyProctorToken, deleteSession);
app.post('/api/sessions/:id/broadcast-email', verifyProctorToken, broadcastTokenEmail);
app.get('/api/users', verifyProctorToken, async (req, res) => {
  try {
    await ensureEduaExamSchema();
    const { sesi_id } = req.query;
    let query = `
      SELECT p.*, COALESCE(s.nama_sesi, 'Sesi 1') as nama_sesi, s.token as sesi_token 
      FROM pengguna p 
      LEFT JOIN sesi_ujian s ON s.id = p.sesi_id 
      WHERE p.peran = "mahasiswa"
    `;
    const params = [];
    if (sesi_id && sesi_id !== 'all' && sesi_id !== 'Semua') {
      const sId = parseInt(sesi_id, 10);
      if (sId === 1) {
        query += ' AND (p.sesi_id = 1 OR p.sesi_id IS NULL)';
      } else {
        query += ' AND p.sesi_id = ?';
        params.push(sId);
      }
    }
    query += ' ORDER BY p.id DESC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/users', verifyProctorToken, async (req, res) => {
  try {
    await ensureEduaExamSchema();
    const { nomor_induk, nama_lengkap, email, telepon, alamat, kata_sandi, sesi_id } = req.body;
    if (!nama_lengkap || (!telepon && !email)) {
      return res.status(400).json({ message: 'Nama lengkap dan No. Telepon (atau Email) wajib diisi.' });
    }
    const finalKode = (nomor_induk && String(nomor_induk).trim()) || generateParticipantCode();
    const finalEmail = (email && String(email).trim()) || `${finalKode.toLowerCase()}@edua.local`;
    const tokenAkses = await generateUniqueParticipantToken();
    const [ins] = await pool.query(
      `INSERT INTO pengguna (nomor_induk, nama_lengkap, email, telepon, alamat, token_akses, kata_sandi, peran, sesi_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'mahasiswa', ?)`,
      [
        finalKode,
        String(nama_lengkap).trim(),
        finalEmail,
        telepon ? String(telepon).trim() : null,
        alamat ? String(alamat).trim() : null,
        tokenAkses,
        kata_sandi || '123456',
        sesi_id ? parseInt(sesi_id, 10) : null,
      ]
    );
    res.json({ message: 'Peserta berhasil ditambahkan', id: ins.insertId, token_akses: tokenAkses });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.put('/api/users/:id', verifyProctorToken, async (req, res) => {
  try {
    await ensureEduaExamSchema();
    const { nomor_induk, nama_lengkap, email, telepon, alamat, sesi_id } = req.body;
    await pool.query(
      `UPDATE pengguna
       SET nomor_induk = COALESCE(NULLIF(?, ''), nomor_induk),
           nama_lengkap = ?,
           email = COALESCE(NULLIF(?, ''), email),
           telepon = ?,
           alamat = ?,
           sesi_id = ?
       WHERE id = ? AND peran = 'mahasiswa'`,
      [
        nomor_induk ? String(nomor_induk).trim() : '',
        String(nama_lengkap || '').trim(),
        email ? String(email).trim() : '',
        telepon ? String(telepon).trim() : null,
        alamat ? String(alamat).trim() : null,
        sesi_id ? parseInt(sesi_id, 10) : null,
        req.params.id,
      ]
    );
    res.json({ message: 'Data peserta berhasil diperbarui' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/users/:id/regenerate-token', verifyProctorToken, async (req, res) => {
  try {
    await ensureEduaExamSchema();
    const newToken = await generateUniqueParticipantToken();
    await pool.query(
      `UPDATE pengguna SET token_akses = ? WHERE id = ? AND peran = 'mahasiswa'`,
      [newToken, req.params.id]
    );
    res.json({ message: 'Token peserta diperbarui', token_akses: newToken });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/users/import', verifyProctorToken, async (req, res) => {
  try {
    await ensureEduaExamSchema();
    const { users, sesi_id } = req.body;
    let count = 0;
    const defaultSesi = sesi_id ? parseInt(sesi_id, 10) : null;
    for (const u of users) {
      try {
        const nama = String(u.name || u.nama_lengkap || '').trim();
        if (!nama) continue;
        const rowSesi = u.sesi_id ? parseInt(u.sesi_id, 10) : defaultSesi;
        const kode = String(u.nim || u.nomor_induk || '').trim() || generateParticipantCode();
        const emailVal = String(u.email || '').trim() || `${kode.toLowerCase()}@edua.local`;
        const phoneVal = u.telepon || u.phone ? String(u.telepon || u.phone).trim() : null;
        const addrVal = u.alamat || u.address ? String(u.alamat || u.address).trim() : null;
        const tok = await generateUniqueParticipantToken();
        await pool.query(
          `INSERT INTO pengguna (nomor_induk, nama_lengkap, email, telepon, alamat, token_akses, kata_sandi, peran, sesi_id) 
           VALUES (?, ?, ?, ?, ?, ?, ?, 'mahasiswa', ?) 
           ON DUPLICATE KEY UPDATE 
             nama_lengkap = VALUES(nama_lengkap), 
             email = VALUES(email),
             telepon = COALESCE(VALUES(telepon), telepon),
             alamat = COALESCE(VALUES(alamat), alamat),
             token_akses = COALESCE(token_akses, VALUES(token_akses)),
             sesi_id = IFNULL(VALUES(sesi_id), sesi_id)`,
          [kode, nama, emailVal, phoneVal, addrVal, tok, '123456', rowSesi]
        );
        count++;
      } catch (e) { /* ignore single row errors */ }
    }
    res.json({ message: `${count} Peserta berhasil diimport` });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/users/:id', verifyProctorToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM pengguna WHERE id = ?', [req.params.id]);
    res.json({ message: 'Peserta berhasil dihapus' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ============================================================
// 3. ROUTE BANK SOAL & MEDIA (Portal Pengawas)
// ============================================================
app.get('/api/questions', verifyProctorToken, getQuestions);
app.post('/api/questions', verifyProctorToken, createQuestion);
app.put('/api/questions/:id', verifyProctorToken, updateQuestion);
app.delete('/api/questions/:id', verifyProctorToken, deleteQuestion);
app.post('/api/questions/batch-delete', verifyProctorToken, batchDeleteQuestions);
app.delete('/api/questions/batch', verifyProctorToken, batchDeleteQuestions);
app.get('/api/questions/passages', verifyProctorToken, getPassages);
app.post('/api/questions/passages', verifyProctorToken, createPassage);
app.put('/api/questions/passages/:id', verifyProctorToken, updatePassage);
app.delete('/api/questions/passages/:id', verifyProctorToken, deletePassage);
app.post('/api/questions/upload-audio', verifyProctorToken, handleAudioUpload);
app.get('/api/questions/audio', verifyProctorToken, getAudioFiles);
app.delete('/api/questions/audio', verifyProctorToken, clearAllAudioFiles);
app.delete('/api/questions/audio/:filename', verifyProctorToken, deleteAudioFile);
app.post('/api/questions/tts', verifyProctorToken, generateTtsAudio);
app.put('/api/questions/master-audio', verifyProctorToken, setMasterAudio);
app.get('/api/questions/template-word', verifyProctorToken, downloadWordTemplate);
app.post('/api/questions/import-word', verifyProctorToken, importQuestionsFromWord);

app.post('/api/questions/import', verifyProctorToken, async (req, res) => {
  try {
    const { questions } = req.body;
    let count = 0;
    
    // Group passages and questions
    for (const q of questions) {
      let wacanaId = null;
      if (q.wacana_teks) {
        // Find existing passage or insert new one
        const [existing] = await pool.query('SELECT id FROM wacana_reading WHERE isi_wacana = ? LIMIT 1', [q.wacana_teks.trim()]);
        if (existing.length > 0) {
          wacanaId = existing[0].id;
        } else {
          const [result] = await pool.query('INSERT INTO wacana_reading (judul, isi_wacana) VALUES (?, ?)', ['Wacana Import', q.wacana_teks.trim()]);
          wacanaId = result.insertId;
        }
      }
      
      await pool.query(
        `INSERT INTO bank_soal (nomor_section, nama_bagian, berkas_audio, wacana_id, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d, jawaban_benar) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [q.section, q.section === 1 ? 'Part A' : null, q.audio || null, wacanaId, q.pertanyaan || '', q.a, q.b, q.c, q.d, q.jawaban ? q.jawaban.toUpperCase() : 'A']
      );
      count++;
    }
    res.json({ message: `${count} Soal berhasil diimport` });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ============================================================
// 4. ROUTE EXECUTION UJIAN (Mahasiswa & SEB Protected)
// ============================================================
app.get('/api/exam/prefetch', verifySebHeader, verifyStudentToken, prefetchQuestions);
app.post('/api/exam/sync-answers', verifySebHeader, verifyStudentToken, syncAnswers);
app.post('/api/exam/submit', verifySebHeader, verifyStudentToken, submitExam);
app.post('/api/exam/proctoring-snapshot', verifyStudentToken, uploadProctoringSnapshot);
app.get('/api/proctoring/snapshots', verifyProctorToken, listProctoringSnapshots);
app.post('/api/proctoring/cleanup', verifyProctorToken, cleanupProctoringNow);

// ============================================================
// 5. ROUTE HASIL & REKAPITULASI SKOR
// ============================================================
app.get('/api/scores/student', verifyStudentToken, getStudentScore);
app.get('/api/scores/recap', verifyProctorToken, getScoreRecap);
app.delete('/api/scores/:id', verifyProctorToken, deleteScoreRecord);

// ============================================================
// 5b. ROUTE INTEGRASI EDUA MANAGEMENT (X-API-Key Protected)
// ============================================================
app.get('/api/integration/results', verifyIntegrationApiKey, getIntegrationResults);

app.get('/api/integration/sessions', verifyIntegrationApiKey, async (_req, res) => {
  try {
    const [sessions] = await pool.query(
      'SELECT id, nama_sesi, token, status_aktif, waktu_mulai, waktu_selesai FROM sesi_ujian ORDER BY id DESC'
    );
    return res.json({ success: true, sessions });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/integration/participants', verifyIntegrationApiKey, async (req, res) => {
  const { sesi_id, participants } = req.body || {};
  const list = Array.isArray(participants) ? participants : [];
  if (list.length === 0) {
    return res.status(400).json({ success: false, message: 'Daftar participants wajib diisi.' });
  }

  const targetSesiId = sesi_id ? parseInt(sesi_id, 10) : null;
  let synced = 0;
  let skipped = 0;

  try {
    await ensureEduaExamSchema();
    for (const p of list) {
      const nomorInduk = String(p.nomor_induk || p.nis || '').trim() || generateParticipantCode();
      const namaLengkap = String(p.nama_lengkap || '').trim();
      const email = String(p.email || `${nomorInduk.toLowerCase()}@edua.local`).trim();
      const telepon = p.telepon ? String(p.telepon).trim() : null;
      const alamat = p.alamat ? String(p.alamat).trim() : null;
      const kataSandi = String(p.kata_sandi || '123456').trim();

      if (!namaLengkap) {
        skipped += 1;
        continue;
      }

      const tokenAkses = await generateUniqueParticipantToken();
      await pool.query(
        `INSERT INTO pengguna (nomor_induk, nama_lengkap, email, telepon, alamat, token_akses, kata_sandi, peran, sesi_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'mahasiswa', ?)
         ON DUPLICATE KEY UPDATE
           nama_lengkap = VALUES(nama_lengkap),
           email = VALUES(email),
           telepon = COALESCE(VALUES(telepon), telepon),
           alamat = COALESCE(VALUES(alamat), alamat),
           token_akses = COALESCE(token_akses, VALUES(token_akses)),
           sesi_id = COALESCE(VALUES(sesi_id), sesi_id)`,
        [nomorInduk, namaLengkap, email, telepon, alamat, tokenAkses, kataSandi, targetSesiId]
      );
      synced += 1;
    }

    return res.json({
      success: true,
      synced,
      skipped,
      message: `${synced} peserta berhasil disinkronkan ke EduA Exam${skipped ? ` (${skipped} dilewati)` : ''}.`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
// 6. ROUTE PENGATURAN SISTEM & JARINGAN (PORTAL PENGAWAS)
// ============================================================
app.get('/api/system/settings', verifyProctorToken, getSystemSettings);
app.post('/api/system/settings', verifyProctorToken, saveSystemSettings);
app.get('/api/system/public-config', getPublicConfig);
app.get('/api/system/ping', pingSystem);
app.post('/api/system/reset-session', verifyProctorToken, resetStudentSession);
app.post('/api/system/force-finish', verifyProctorToken, forceFinishStudentExam);
app.get('/api/system/active-sessions', verifyProctorToken, getActiveSessionsController);
app.get('/api/system/download-seb-config', verifyProctorToken, downloadSebConfigFile);
app.get('/api/system/backup-db', verifyProctorToken, backupDatabase);
app.get('/api/system/integration', verifyProctorToken, getIntegrationConfig);
app.post('/api/system/integration', verifyProctorToken, saveIntegrationConfig);
app.post('/api/system/integration/generate-key', verifyProctorToken, generateIntegrationApiKey);

// ============================================================
// 6b. ROUTE WHATSAPP GATEWAY & BLAST (Baileys)
// ============================================================
app.get('/api/wa/status', verifyProctorToken, (_req, res) => {
  return res.json(getWaStatus());
});

app.post('/api/wa/connect', verifyProctorToken, async (req, res) => {
  try {
    const status = await connectWa({ phoneNumber: req.body?.phoneNumber || '' });
    return res.json(status);
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Gagal menghubungkan WhatsApp.' });
  }
});

app.post('/api/wa/disconnect', verifyProctorToken, async (_req, res) => {
  try {
    const status = await disconnectWa();
    return res.json(status);
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Gagal memutuskan WhatsApp.' });
  }
});

app.post('/api/wa/blast', verifyProctorToken, async (req, res) => {
  try {
    await ensureEduaExamSchema();
    const { participantIds, sesi_id, examUrl, customNote } = req.body || {};
    let query = `
      SELECT p.id, p.nama_lengkap, p.telepon, p.email, p.token_akses,
             COALESCE(s.nama_sesi, 'Sesi 1') AS nama_sesi
      FROM pengguna p
      LEFT JOIN sesi_ujian s ON s.id = p.sesi_id
      WHERE p.peran = 'mahasiswa'
    `;
    const params = [];

    if (Array.isArray(participantIds) && participantIds.length > 0) {
      query += ' AND p.id IN (?)';
      params.push(participantIds.map((x) => Number(x)));
    } else if (sesi_id && sesi_id !== 'all') {
      const sId = parseInt(sesi_id, 10);
      if (sId === 1) {
        query += ' AND (p.sesi_id = 1 OR p.sesi_id IS NULL)';
      } else {
        query += ' AND p.sesi_id = ?';
        params.push(sId);
      }
    }

    const [rows] = await pool.query(query, params);
    if (rows.length === 0) {
      return res.status(400).json({ message: 'Tidak ada peserta yang ditemukan untuk dikirim WA.' });
    }

    const targetUrl = examUrl || `${req.protocol}://${req.get('host')}`;
    const report = await sendWaBlast(rows, targetUrl, customNote || '');
    return res.json({
      ...report,
      message: `WA Blast selesai: ${report.sent} terkirim, ${report.failed} gagal.`,
    });
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Gagal mengirim WA Blast.' });
  }
});

app.post('/api/wa/send-certificate', verifyProctorToken, async (req, res) => {
  try {
    const items = Array.isArray(req.body?.items)
      ? req.body.items
      : req.body?.phone && req.body?.pdfBase64
      ? [req.body]
      : [];

    if (items.length === 0) {
      return res.status(400).json({ message: 'Data sertifikat atau nomor WA peserta tidak valid.' });
    }

    let sent = 0;
    let failed = 0;
    const results = [];

    for (const item of items) {
      try {
        const cleanB64 = String(item.pdfBase64 || '').replace(/^data:application\/pdf[^,]*,/i, '');
        const buffer = Buffer.from(cleanB64, 'base64');
        await sendWaDocument(
          item.phone,
          buffer,
          item.fileName || 'Sertifikat_TOEFL_EduA.pdf',
          item.caption || ''
        );
        sent += 1;
        results.push({ nama: item.nama_lengkap, status: 'sent' });
      } catch (err) {
        failed += 1;
        results.push({ nama: item.nama_lengkap, status: 'failed', reason: err.message });
      }
      if (items.length > 1) {
        await new Promise((r) => setTimeout(r, 1500));
      }
    }

    return res.json({
      sent,
      failed,
      results,
      message: `Pengiriman sertifikat PDF selesai: ${sent} terkirim, ${failed} gagal.`,
    });
  } catch (err) {
    return res.status(400).json({ message: err.message || 'Gagal mengirim sertifikat via WhatsApp.' });
  }
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'SECURE-TOEFL CBT API Server is running',
    timestamp: new Date().toISOString()
  });
});

// ============================================================
// 7. FRONTEND SPA / LAN HANDLER
// ============================================================
const clientDist = path.join(__dirname, '../dist');
if (fs.existsSync(clientDist)) {
  app.use(
    express.static(clientDist, {
      maxAge: '7d',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );
}

// Redirect atau serve index.html untuk akses browser via LAN agar tidak "Cannot GET /"
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/static')) {
    return next();
  }

  // Jika build produksi tersedia dan aktif
  if (process.env.NODE_ENV === 'production' && fs.existsSync(clientDist)) {
    return res.sendFile(path.join(clientDist, 'index.html'));
  }

  // Di mode development (Vite), alihkan browser langsung ke port client 5174
  const host = req.hostname;
  return res.redirect(`http://${host}:5174${req.originalUrl}`);
});

app.listen(PORT, () => {
  console.log(`[API SERVER] Express running on http://localhost:${PORT}`);
});

