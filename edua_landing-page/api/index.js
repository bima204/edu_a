import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { testConnection, getDatabaseErrorHint } from './database.js';
import { verifyAdminToken, verifyStudentToken } from './middleware/authAdmin.js';
import { uploadImage, UPLOAD_DIR } from './middleware/uploadImage.js';
import {
  loginAdmin,
  registerStudent,
  getAdminProfile,
  updateAdminProfile,
} from './controllers/authController.js';
import {
  getStudentPortalData,
  updateStudentProfile,
  uploadPaymentProof,
  adminListStudents,
  adminCreateReport,
  adminDeleteReport,
  adminCreateBill,
  adminUpdateBillStatus,
  adminDeleteBill,
} from './controllers/studentController.js';
import {
  getPublicSiteData,
  getAdminSettings,
  updateSettingByKey,
  uploadSingleImage,
} from './controllers/siteController.js';
import {
  listFeatures,
  createFeature,
  updateFeature,
  deleteFeature,
} from './controllers/featureController.js';
import {
  listGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} from './controllers/galleryController.js';
import {
  submitContactMessage,
  listMessages,
  markMessageRead,
  deleteMessage,
  getDashboardStats,
} from './controllers/messageController.js';
import {
  sandboxCheckout,
  listIntegrationPayments,
} from './controllers/paymentGatewayController.js';
import {
  attachTutorPhotos,
  deleteTutorPhoto,
  getPublicTutorsWithFallback,
  getPublicReviewsWithFallback,
  upsertTutorPhoto,
  adminListTutors,
  adminCreateTutor,
  adminUpdateTutor,
  adminDeleteTutor,
  adminListReviews,
  adminCreateReview,
  adminUpdateReview,
  adminDeleteReview,
} from './controllers/showcaseController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
app.disable('x-powered-by');
const PORT = Number(process.env.PORT) || 5005;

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

// Static assets (uploaded photos & logos)
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
app.use('/static', express.static(path.resolve(__dirname, 'static')));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await testConnection();
    res.json({ success: true, status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ success: false, status: 'error', message: err.message });
  }
});

// Public routes
app.get('/api/site', getPublicSiteData);
app.post('/api/contact', submitContactMessage);

// Bridge ke EduA Management (Single Source of Truth)
const MANAGEMENT_API_BASE = (process.env.MANAGEMENT_API_BASE_URL || 'http://localhost:5001').replace(/\/$/, '');

app.get('/api/management/landing-config', async (_req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/public/landing-config`);
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'EduA Management API belum terjangkau.',
      detail: err.message,
    });
  }
});

app.post('/api/management/intake', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/public/intake`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal mengirim pendaftaran ke EduA Management.',
      detail: err.message,
    });
  }
});

app.post('/api/management/portal-login', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/public/portal-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'EduA Management API belum terjangkau.',
      detail: err.message,
    });
  }
});

app.post('/api/management/chat/message', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/public/chat/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Layanan chat EduA belum terjangkau.',
      detail: err.message,
    });
  }
});

app.get('/api/management/chat/history', async (req, res) => {
  try {
    const token = encodeURIComponent(String(req.query.visitor_token || ''));
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/public/chat/history?visitor_token=${token}`);
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Riwayat chat EduA belum terjangkau.',
      detail: err.message,
    });
  }
});

app.post('/api/management/chat/wa-consent', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/public/chat/wa-consent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Layanan chat EduA belum terjangkau.',
      detail: err.message,
    });
  }
});

app.get('/api/management/portal/student', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/portal/student`, {
      method: 'GET',
      headers: {
        Authorization: req.headers.authorization || '',
      },
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal memuat data portal dari EduA Management.',
      detail: err.message,
    });
  }
});

app.put('/api/management/portal/student/profile', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/portal/student/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: req.headers.authorization || '',
      },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal memperbarui profil siswa.',
      detail: err.message,
    });
  }
});

app.put('/api/management/portal/student/password', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/portal/student/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: req.headers.authorization || '',
      },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal memperbarui kata sandi portal.',
      detail: err.message,
    });
  }
});

app.post('/api/management/portal/student/reviews', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/portal/student/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: req.headers.authorization || '',
      },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal mengirim ulasan siswa.',
      detail: err.message,
    });
  }
});

app.post('/api/management/portal/student/holidays/:id/rsvp', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/portal/student/holidays/${req.params.id}/rsvp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: req.headers.authorization || '',
      },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal mengonfirmasi kehadiran event.',
      detail: err.message,
    });
  }
});

// Ulasan siswa: ambil dari EduA Management, fallback ke tabel ulasan_siswa di database lokal.
app.get('/api/management/reviews', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/public/reviews`, {
      signal: AbortSignal.timeout(2500),
    });
    if (upstream.ok) {
      const data = await upstream.json();
      if (Array.isArray(data?.reviews) && data.reviews.length > 0) {
        return res.json(data);
      }
    }
  } catch {
    // EduA Management belum terjangkau; gunakan data ulasan dari database landingpageedua.
  }
  return getPublicReviewsWithFallback(req, res);
});

// Bridge Tutor ke EduA Management, fallback ke tabel tutor_publik di database lokal.
app.get('/api/management/tutors', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/public/tutors`, {
      signal: AbortSignal.timeout(2500),
    });
    if (upstream.ok) {
      const data = await upstream.json();
      if (Array.isArray(data?.tutors) && data.tutors.length > 0) {
        const enriched = await attachTutorPhotos(data.tutors);
        return res.json({ ...data, tutors: enriched });
      }
    }
  } catch {
    // EduA Management belum terjangkau; gunakan data tutor dari database landingpageedua.
  }
  return getPublicTutorsWithFallback(req, res);
});

app.post('/api/management/tutor-login', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/public/tutor-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'EduA Management API belum terjangkau.',
      detail: err.message,
    });
  }
});

app.get('/api/management/portal/tutor', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/portal/tutor`, {
      method: 'GET',
      headers: { Authorization: req.headers.authorization || '' },
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal memuat portal tutor dari EduA Management.',
      detail: err.message,
    });
  }
});

app.post('/api/management/portal/tutor/sessions/:id/journal', async (req, res) => {
  try {
    const upstream = await fetch(
      `${MANAGEMENT_API_BASE}/api/portal/tutor/sessions/${req.params.id}/journal`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: req.headers.authorization || '',
        },
        body: JSON.stringify(req.body || {}),
      }
    );
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal menyimpan jurnal mengajar.',
      detail: err.message,
    });
  }
});

app.post('/api/management/portal/tutor/substitutes', async (req, res) => {
  try {
    const upstream = await fetch(`${MANAGEMENT_API_BASE}/api/portal/tutor/substitutes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: req.headers.authorization || '',
      },
      body: JSON.stringify(req.body || {}),
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      success: false,
      message: 'Gagal mengirim pengajuan pengganti.',
      detail: err.message,
    });
  }
});

// Sandbox Payment Gateway & Pull Sync untuk EduA Management (mendukung upload bukti gambar)
app.post(
  '/api/payments/sandbox/checkout',
  (req, res, next) => {
    const ct = String(req.headers['content-type'] || '');
    if (ct.includes('multipart/form-data')) {
      return uploadImage.single('image')(req, res, next);
    }
    return next();
  },
  sandboxCheckout
);
app.get('/api/integration/payments', listIntegrationPayments);

// Auth routes (unified login for admin & siswa + student register)
app.post('/api/auth/login', loginAdmin);
app.post('/api/auth/register', registerStudent);
app.get('/api/auth/profile', verifyAdminToken, getAdminProfile);
app.put('/api/auth/profile', verifyAdminToken, updateAdminProfile);

// Student Portal routes (protected by siswa JWT)
app.get('/api/student/portal', verifyStudentToken, getStudentPortalData);
app.put('/api/student/profile', verifyStudentToken, updateStudentProfile);
app.post('/api/student/bills/:id/pay', verifyStudentToken, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return uploadPaymentProof(req, res);
  });
});

// Protected Admin routes
app.get('/api/admin/stats', verifyAdminToken, getDashboardStats);
app.get('/api/admin/settings', verifyAdminToken, getAdminSettings);
app.put('/api/admin/settings/:key', verifyAdminToken, updateSettingByKey);

app.post('/api/admin/upload', verifyAdminToken, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return uploadSingleImage(req, res);
  });
});

app.get('/api/admin/features', verifyAdminToken, listFeatures);
app.post('/api/admin/features', verifyAdminToken, createFeature);
app.put('/api/admin/features/:id', verifyAdminToken, updateFeature);
app.delete('/api/admin/features/:id', verifyAdminToken, deleteFeature);

app.get('/api/admin/gallery', verifyAdminToken, listGallery);
app.post('/api/admin/gallery', verifyAdminToken, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return createGalleryItem(req, res);
  });
});
app.put('/api/admin/gallery/:id', verifyAdminToken, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return updateGalleryItem(req, res);
  });
});
app.delete('/api/admin/gallery/:id', verifyAdminToken, deleteGalleryItem);

app.get('/api/admin/tutors', verifyAdminToken, adminListTutors);
app.post('/api/admin/tutors', verifyAdminToken, adminCreateTutor);
app.put('/api/admin/tutors/:id', verifyAdminToken, adminUpdateTutor);
app.delete('/api/admin/tutors/:id', verifyAdminToken, adminDeleteTutor);

app.get('/api/admin/reviews', verifyAdminToken, adminListReviews);
app.post('/api/admin/reviews', verifyAdminToken, adminCreateReview);
app.put('/api/admin/reviews/:id', verifyAdminToken, adminUpdateReview);
app.delete('/api/admin/reviews/:id', verifyAdminToken, adminDeleteReview);

app.post('/api/admin/tutors/:nip/photo', verifyAdminToken, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    return upsertTutorPhoto(req, res);
  });
});
app.delete('/api/admin/tutors/:nip/photo', verifyAdminToken, deleteTutorPhoto);

app.get('/api/admin/messages', verifyAdminToken, listMessages);
app.patch('/api/admin/messages/:id/read', verifyAdminToken, markMessageRead);
app.delete('/api/admin/messages/:id', verifyAdminToken, deleteMessage);

// Admin Student, Learning Reports & Billing management
app.get('/api/admin/students', verifyAdminToken, adminListStudents);
app.post('/api/admin/students/reports', verifyAdminToken, adminCreateReport);
app.delete('/api/admin/students/reports/:id', verifyAdminToken, adminDeleteReport);
app.post('/api/admin/students/bills', verifyAdminToken, adminCreateBill);
app.patch('/api/admin/students/bills/:id/status', verifyAdminToken, adminUpdateBillStatus);
app.delete('/api/admin/students/bills/:id', verifyAdminToken, adminDeleteBill);

// Serve production build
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
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/static')) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      name: 'EduA Indonesia Company Profile API',
      status: 'running',
      frontend: 'http://localhost:5175',
    });
  });
}

app.listen(PORT, () => {
  console.log(`[EduA API] Server berjalan di http://localhost:${PORT}`);
  testConnection()
    .then(() => console.log('[EduA API] Koneksi database OK'))
    .catch((err) => {
      console.error('[EduA API] Koneksi database gagal:', err?.sqlMessage || err?.message || err);
      const hint = getDatabaseErrorHint(err);
      if (hint) console.error(`[EduA API] ${hint}`);
    });
});
