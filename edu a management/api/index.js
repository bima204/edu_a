import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, verifyDatabase } from './database.js';
import { ensureDefaultAdmin, login, getMe } from './controllers/authController.js';
import { getDashboardSummary, getOwnerOverview } from './controllers/dashboardController.js';
import {
  getMasterOverview,
  createTahunAjaran,
  activateTahunAjaran,
  deleteTahunAjaran,
  createMataPelajaran,
  deleteMataPelajaran,
  createProgramBelajar,
  deleteProgramBelajar,
  createCoaAccount,
  updateCoaAccount,
  deleteCoaAccount,
  getAuditLogs,
} from './controllers/masterController.js';
import {
  listSiswa,
  createSiswa,
  updateSiswa,
  updateSiswaStatus,
  updateSiswaPrefs,
  setSiswaAccountPassword,
  bulkImportSiswa,
  deleteSiswa,
  listTutor,
  createTutor,
  bulkImportTutor,
  setTutorAccountPassword,
  updateTutorTarif,
  toggleTutorActive,
  deleteTutor,
} from './controllers/peopleController.js';
import {
  listProspek,
  createProspek,
  createPublicIntake,
  updateTahapProspek,
  convertProspekToSiswa,
  deleteProspek,
} from './controllers/crmController.js';
import {
  listMasterTarif,
  updateMasterTarif,
  generateMonthlyInvoices,
  listRombel,
  createRombel,
  deleteRombel,
  listJadwalRutin,
  createJadwalRutin,
  generateSesiFromJadwalRutin,
  rescheduleSesiInstance,
  recordSesiKehadiran,
  listMasterPayrollRates,
  updateMasterPayrollRate,
  getAutoPayrollRecap,
  listWaTemplates,
  saveWaTemplate,
  getWaQueue,
  logWaBlast,
} from './controllers/operationsController.js';
import {
  listSesi,
  createSesi,
  updateStatusSesi,
  deleteSesi,
  listPengganti,
  createPengganti,
  completePengganti,
  rejectPengganti,
} from './controllers/scheduleController.js';
import {
  listTagihan,
  createTagihan,
  recordPembayaran,
  verifyPembayaran,
  listJurnal,
  createJurnalManual,
  getLaporanKeuangan,
  getBukuBesar,
  getArusKas,
} from './controllers/financeController.js';
import { getPayrollSummary, payTutorPayroll, kioskCheckin } from './controllers/payrollController.js';
import {
  getSettings,
  updateSettings,
  listJurnalMengajar,
  saveJurnalMengajar,
  getTodoHub,
  getStudentPortal,
  loginStudentPortal,
  getUnifiedStudentPortal,
  updateStudentPortalProfile,
  changeStudentPortalPassword,
  backupManagementDatabase,
  listPengguna,
  createPengguna,
  togglePengguna,
  changePassword,
  submitStudentReview,
  getPublicReviews,
  toggleHolidayEventRsvp,
} from './controllers/systemController.js';
import {
  getPublicTutors,
  loginTutorPortal,
  getTutorPortalData,
  submitTutorJournal,
  requestTutorSubstitute,
  listAdminTutorLeaves,
  decideAdminTutorLeave,
} from './controllers/tutorPortalController.js';
import multer from 'multer';
import {
  listPaket,
  createPaket,
  enrollSiswaPaket,
  listOtherIncome,
  createBarang,
  recordPenjualanLain,
  listReviewsAndHolidays,
  createHoliday,
  deleteHoliday,
  createReview,
} from './controllers/extraModulesController.js';
import {
  verifyApiKey,
  getLandingConfig,
  getAdminLandingFormConfig,
  updateAdminLandingFormConfig,
  listCabang,
  createCabang,
  toggleCabangStatus,
  listApiKeys,
  createApiKey,
  deleteApiKey,
  receiveExamResult,
  listExamResults,
} from './controllers/ecosystemController.js';
import {
  listPresensiStaf,
  createPresensiStaf,
  deletePresensiStaf,
} from './controllers/attendanceController.js';
import {
  receiveExamResultPush,
  listAdminExamResults,
  syncAdminExamResults,
  getAdminExamIntegrationConfig,
  updateAdminExamIntegrationConfig,
  listRemoteExamSessions,
  pushParticipantsToExam,
} from './controllers/examIntegrationController.js';
import {
  receiveLandingPaymentPush,
  listAdminLandingPayments,
  syncAdminLandingPayments,
  getAdminLandingIntegrationConfig,
  updateAdminLandingIntegrationConfig,
} from './controllers/landingIntegrationController.js';
import {
  waSessionStatus,
  waSessionConnect,
  waSessionDisconnect,
  waSendDirect,
  waBlastDirect,
} from './controllers/waGatewayController.js';
import {
  postPublicChatMessage,
  getPublicChatHistory,
  listWebChatSessions,
  getWebChatMessages,
  replyWebChatSession,
  closeWebChatSession,
  requestMoveToWa,
  respondWaConsent,
} from './controllers/webChatController.js';
import { autoRestoreWa } from './services/whatsappService.js';
import { verifyLandingApiKey } from './middleware/landingApiKeyMiddleware.js';
import { verifyExamApiKey } from './middleware/examApiKeyMiddleware.js';
import { verifyToken, requireRoles } from './middleware/authMiddleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
app.disable('x-powered-by');
const PORT = Number(process.env.PORT || 5001);

app.use((_req, res, next) => {
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https: wss: ws:; frame-ancestors 'self';"
  );
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/static', express.static(path.join(__dirname, 'static')));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT DATABASE() AS db, VERSION() AS version');
    res.json({
      status: 'ok',
      service: 'EduA Management API',
      database: rows[0]?.db ?? null,
      mysqlVersion: rows[0]?.version ?? null,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Gagal terhubung ke MySQL (pastikan XAMPP MySQL aktif).',
      error: err.message,
    });
  }
});

// Autentikasi
app.post('/api/auth/login', login);
app.get('/api/auth/me', verifyToken, getMe);

// Dashboard
app.get('/api/dashboard/summary', verifyToken, getDashboardSummary);
app.get('/api/dashboard/owner', verifyToken, requireRoles('owner'), getOwnerOverview);

// Master Data (terproteksi JWT)
app.get('/api/master/overview', verifyToken, getMasterOverview);
app.post('/api/master/tahun-ajaran', verifyToken, createTahunAjaran);
app.patch('/api/master/tahun-ajaran/:id/activate', verifyToken, activateTahunAjaran);
app.delete('/api/master/tahun-ajaran/:id', verifyToken, deleteTahunAjaran);
app.post('/api/master/mata-pelajaran', verifyToken, createMataPelajaran);
app.delete('/api/master/mata-pelajaran/:id', verifyToken, deleteMataPelajaran);
app.post('/api/master/program-belajar', verifyToken, createProgramBelajar);
app.delete('/api/master/program-belajar/:id', verifyToken, deleteProgramBelajar);
app.post('/api/master/coa', verifyToken, createCoaAccount);
app.put('/api/master/coa/:id', verifyToken, updateCoaAccount);
app.delete('/api/master/coa/:id', verifyToken, deleteCoaAccount);

// Presensi & Rekap Staf/Tutor (Admin Recap — Non-GPS)
app.get('/api/presensi-staf', verifyToken, listPresensiStaf);
app.post('/api/presensi-staf', verifyToken, createPresensiStaf);
app.delete('/api/presensi-staf/:id', verifyToken, deletePresensiStaf);

// Audit Trail (Khusus Owner)
app.get('/api/audit-logs', verifyToken, requireRoles('owner'), getAuditLogs);

// Direktori Siswa & Tutor
app.get('/api/siswa', verifyToken, listSiswa);
app.post('/api/siswa', verifyToken, createSiswa);
app.post('/api/siswa/import', verifyToken, bulkImportSiswa);
app.put('/api/siswa/:id', verifyToken, updateSiswa);
app.patch('/api/siswa/:id/status', verifyToken, updateSiswaStatus);
app.patch('/api/siswa/:id/prefs', verifyToken, updateSiswaPrefs);
app.put('/api/siswa/:id/account', verifyToken, setSiswaAccountPassword);
app.delete('/api/siswa/:id', verifyToken, deleteSiswa);

app.get('/api/tutor', verifyToken, listTutor);
app.post('/api/tutor', verifyToken, createTutor);
app.post('/api/tutor/import', verifyToken, bulkImportTutor);
app.post('/api/tutor/:id/account', verifyToken, setTutorAccountPassword);
app.patch('/api/tutor/:id/tarif', verifyToken, updateTutorTarif);
app.patch('/api/tutor/:id/toggle', verifyToken, toggleTutorActive);
app.delete('/api/tutor/:id', verifyToken, deleteTutor);

// CRM Leads Pipeline
app.get('/api/prospek', verifyToken, listProspek);
app.post('/api/prospek', verifyToken, createProspek);
app.patch('/api/prospek/:id/tahap', verifyToken, updateTahapProspek);
app.post('/api/prospek/:id/convert', verifyToken, convertProspekToSiswa);
app.delete('/api/prospek/:id', verifyToken, deleteProspek);

// Schedule Board & Substitute Tutor (Pengalihan Honor Otomatis)
app.get('/api/sesi', verifyToken, listSesi);
app.post('/api/sesi', verifyToken, createSesi);
app.patch('/api/sesi/:id/status', verifyToken, updateStatusSesi);
app.delete('/api/sesi/:id', verifyToken, deleteSesi);

app.get('/api/pengganti', verifyToken, listPengganti);
app.post('/api/pengganti', verifyToken, createPengganti);
app.post('/api/pengganti/:id/approve', verifyToken, completePengganti);
app.post('/api/pengganti/:id/reject', verifyToken, rejectPengganti);

// Keuangan & Akuntansi Double-Entry Anti-Bug
app.get('/api/keuangan/tagihan', verifyToken, listTagihan);
app.post('/api/keuangan/tagihan', verifyToken, createTagihan);
app.post('/api/keuangan/tagihan/:id/bayar', verifyToken, recordPembayaran);
app.post('/api/keuangan/pembayaran/:id/verify', verifyToken, verifyPembayaran);

app.get('/api/akuntansi/jurnal', verifyToken, listJurnal);
app.post('/api/akuntansi/jurnal', verifyToken, createJurnalManual);
app.get('/api/akuntansi/laporan', verifyToken, getLaporanKeuangan);
app.get('/api/akuntansi/buku-besar', verifyToken, getBukuBesar);
app.get('/api/akuntansi/arus-kas', verifyToken, getArusKas);

// Pengguna (Khusus Owner) & Ganti Password (Semua Role)
app.get('/api/pengguna', verifyToken, requireRoles('owner'), listPengguna);
app.post('/api/pengguna', verifyToken, requireRoles('owner'), createPengguna);
app.patch('/api/pengguna/:id/toggle', verifyToken, requireRoles('owner'), togglePengguna);
app.put('/api/auth/change-password', verifyToken, changePassword);

// Paket Belajar & Enrollment, Other Income & Stok, Hari Libur, Two-Way Reviews
app.get('/api/paket', verifyToken, listPaket);
app.post('/api/paket', verifyToken, createPaket);
app.post('/api/paket/enroll', verifyToken, enrollSiswaPaket);

app.get('/api/other-income', verifyToken, listOtherIncome);
app.post('/api/other-income/barang', verifyToken, createBarang);
app.post('/api/other-income/jual', verifyToken, recordPenjualanLain);

app.get('/api/reviews-holidays', verifyToken, listReviewsAndHolidays);
app.post('/api/holidays', verifyToken, createHoliday);
app.delete('/api/holidays/:id', verifyToken, deleteHoliday);
app.post('/api/reviews', verifyToken, createReview);

// Ekosistem 3 Produk: Landing Page Config, Cabang, API Keys & EduA Exam Bridge
app.get('/api/public/landing-config', getLandingConfig);
app.get('/api/cabang', verifyToken, listCabang);
app.post('/api/cabang', verifyToken, requireRoles('owner'), createCabang);
app.patch('/api/cabang/:id/status', verifyToken, requireRoles('owner'), toggleCabangStatus);
app.get('/api/integrasi/api-keys', verifyToken, requireRoles('owner'), listApiKeys);
app.post('/api/integrasi/api-keys', verifyToken, requireRoles('owner'), createApiKey);
app.delete('/api/integrasi/api-keys/:id', verifyToken, requireRoles('owner'), deleteApiKey);
app.post('/api/integrasi/exam/results', verifyApiKey, receiveExamResult);
app.get('/api/integrasi/exam/results', verifyToken, listExamResults);

// Integrasi Hybrid EduA Exam (Push Webhook X-API-Key + Admin List, Config & Pull Sync)
app.post('/api/integration/exam-results', verifyExamApiKey, receiveExamResultPush);
app.get('/api/admin/exam-results', verifyToken, listAdminExamResults);
app.post('/api/admin/exam-results/sync', verifyToken, syncAdminExamResults);
app.get('/api/admin/exam-integration/config', verifyToken, getAdminExamIntegrationConfig);
app.post('/api/admin/exam-integration/config', verifyToken, updateAdminExamIntegrationConfig);
app.get('/api/admin/exam-sessions', verifyToken, listRemoteExamSessions);
app.post('/api/admin/exam-participants/sync', verifyToken, pushParticipantsToExam);

// Integrasi Hybrid Company Profile / Landing Page & Payment Gateway
app.post('/api/integration/landing-payments', verifyLandingApiKey, receiveLandingPaymentPush);
app.get('/api/admin/landing-payments', verifyToken, listAdminLandingPayments);
app.post('/api/admin/landing-payments/sync', verifyToken, syncAdminLandingPayments);
app.get('/api/admin/landing-integration/config', verifyToken, getAdminLandingIntegrationConfig);
app.post('/api/admin/landing-integration/config', verifyToken, updateAdminLandingIntegrationConfig);
app.get('/api/admin/landing-form-config', verifyToken, getAdminLandingFormConfig);
app.post('/api/admin/landing-form-config', verifyToken, updateAdminLandingFormConfig);

// Upload file statis via Multer ke api/static/uploads (sesuai tech.md)
const uploadDir = path.join(__dirname, 'static/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir, limits: { fileSize: 5 * 1024 * 1024 } });
app.post('/api/upload', verifyToken, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'File tidak ditemukan.' });
  return res.status(201).json({ url: `/static/uploads/${req.file.filename}`, originalName: req.file.originalname });
});

// Payroll Otomatis & Front-Desk Kiosk
app.get('/api/keuangan/payroll', verifyToken, getPayrollSummary);
app.post('/api/keuangan/payroll/:tutorId/bayar', verifyToken, payTutorPayroll);
app.post('/api/presensi/kiosk-checkin', kioskCheckin);

// Pengaturan, Jurnal Mengajar & To-do Hub
app.get('/api/pengaturan', verifyToken, getSettings);
app.put('/api/pengaturan', verifyToken, requireRoles('owner'), updateSettings);
app.get('/api/admin/backup-db', verifyToken, requireRoles('owner'), backupManagementDatabase);
app.get('/api/jurnal-mengajar', verifyToken, listJurnalMengajar);
app.put('/api/jurnal-mengajar/:id', verifyToken, saveJurnalMengajar);
app.get('/api/todo', verifyToken, getTodoHub);
app.post('/api/public/intake', createPublicIntake);
app.post('/api/public/portal', getStudentPortal);
app.post('/api/public/portal-login', loginStudentPortal);
app.get('/api/portal/student', verifyToken, getUnifiedStudentPortal);
app.put('/api/portal/student/profile', verifyToken, updateStudentPortalProfile);
app.put('/api/portal/student/password', verifyToken, changeStudentPortalPassword);
app.post('/api/portal/student/reviews', verifyToken, submitStudentReview);
app.post('/api/portal/student/holidays/:id/rsvp', verifyToken, toggleHolidayEventRsvp);
app.get('/api/public/reviews', getPublicReviews);
app.get('/api/public/tutors', getPublicTutors);
app.post('/api/public/tutor-login', loginTutorPortal);
app.get('/api/portal/tutor', verifyToken, getTutorPortalData);
app.post('/api/portal/tutor/sessions/:id/journal', verifyToken, submitTutorJournal);
app.post('/api/portal/tutor/substitutes', verifyToken, requestTutorSubstitute);
app.get('/api/admin/tutor-leaves', verifyToken, listAdminTutorLeaves);
app.post('/api/admin/tutor-leaves/:id/decide', verifyToken, decideAdminTutorLeave);
app.get('/api/public/areas', async (_req, res) => {
  const [rows] = await pool.query('SELECT id, nama_area, latitude, longitude, radius_meter, keterangan FROM area_presensi ORDER BY id');
  res.json({ areas: rows });
});

// Master Tarif, Over-Session Billing, Rombel/Jadwal Rutin, Payroll Otomatis, & WA Center
app.get('/api/master-tarif', verifyToken, listMasterTarif);
app.put('/api/master-tarif/:id', verifyToken, updateMasterTarif);
app.post('/api/billing/generate-monthly', verifyToken, generateMonthlyInvoices);

app.get('/api/rombel', verifyToken, listRombel);
app.post('/api/rombel', verifyToken, createRombel);
app.delete('/api/rombel/:id', verifyToken, deleteRombel);

app.get('/api/jadwal-rutin', verifyToken, listJadwalRutin);
app.post('/api/jadwal-rutin', verifyToken, createJadwalRutin);
app.post('/api/jadwal-rutin/generate', verifyToken, generateSesiFromJadwalRutin);
app.patch('/api/sesi/:id/reschedule', verifyToken, rescheduleSesiInstance);
app.post('/api/sesi/:id/kehadiran', verifyToken, recordSesiKehadiran);

app.get('/api/payroll-rates', verifyToken, listMasterPayrollRates);
app.put('/api/payroll-rates/:id', verifyToken, updateMasterPayrollRate);
app.get('/api/payroll/auto-recap', verifyToken, getAutoPayrollRecap);

app.get('/api/wa/templates', verifyToken, listWaTemplates);
app.post('/api/wa/templates', verifyToken, saveWaTemplate);
app.put('/api/wa/templates/:id', verifyToken, saveWaTemplate);
app.get('/api/wa/queue', verifyToken, getWaQueue);
app.post('/api/wa/logs', verifyToken, logWaBlast);
app.get('/api/wa/session/status', verifyToken, waSessionStatus);
app.post('/api/wa/session/connect', verifyToken, waSessionConnect);
app.post('/api/wa/session/disconnect', verifyToken, waSessionDisconnect);
app.post('/api/wa/send-direct', verifyToken, waSendDirect);
app.post('/api/wa/blast-direct', verifyToken, waBlastDirect);

// Live Web CS Chatbot (Landing Page <-> Management)
app.post('/api/public/chat/message', postPublicChatMessage);
app.get('/api/public/chat/history', getPublicChatHistory);
app.post('/api/public/chat/wa-consent', respondWaConsent);
app.get('/api/chat/sessions', verifyToken, listWebChatSessions);
app.get('/api/chat/sessions/:id/messages', verifyToken, getWebChatMessages);
app.post('/api/chat/sessions/:id/reply', verifyToken, replyWebChatSession);
app.post('/api/chat/sessions/:id/request-wa', verifyToken, requestMoveToWa);
app.patch('/api/chat/sessions/:id/close', verifyToken, closeWebChatSession);

// Production: sajikan hasil build Vite dari dist/
const distDir = path.resolve(__dirname, '../dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      maxAge: '7d',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function start() {
  try {
    await verifyDatabase();
    await ensureDefaultAdmin();
  } catch (err) {
    console.error('[API] Peringatan koneksi DB:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`[API] EduA Management API aktif di http://localhost:${PORT}`);
    setTimeout(() => autoRestoreWa().catch(() => {}), 3000);
  });
}

start();
