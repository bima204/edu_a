import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SiteProvider } from '@/services/siteContext';
import { TOKEN_KEY, getStoredUser } from '@/services/api';
import { EduAChatWidget } from '@/components/common/EduAChatWidget';

import LandingPage from '@/pages/LandingPage';

const AuthLogin = lazy(() => import('@/pages/auth/AuthLogin'));
const AuthRegister = lazy(() => import('@/pages/auth/AuthRegister'));
const StudentPortal = lazy(() => import('@/pages/student/StudentPortal'));
const TutorPortal = lazy(() => import('@/pages/tutor/TutorPortal'));
const PreviewPage = lazy(() => import('@/pages/PreviewPage'));
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminStudents = lazy(() => import('@/pages/admin/AdminStudents'));
const AdminAccount = lazy(() => import('@/pages/admin/AdminAccount'));

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen"
    >
      {children}
    </motion.div>
  );
}

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem(TOKEN_KEY);
  const user = getStoredUser();
  if (!token || user?.peran !== 'admin') {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function ProtectedStudentRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem(TOKEN_KEY);
  const user = getStoredUser();
  if (!token || user?.peran !== 'siswa') {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function ProtectedTutorRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem(TOKEN_KEY);
  const user = getStoredUser();
  if (!token || user?.peran !== 'tutor') {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function AnimatedRoutes() {
  const location = useLocation();
  // Group /admin/* and /login <-> /daftar so sidebar and auth tabs switch instantaneously without flickering
  const routeKey = location.pathname.startsWith('/admin')
    ? '/admin'
    : location.pathname === '/login' || location.pathname === '/daftar'
      ? '/auth'
      : location.pathname;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-xs font-semibold text-ink-muted">
          Memuat halaman...
        </div>
      }
    >
      <AnimatePresence mode="wait">
        <Routes location={location} key={routeKey}>
        <Route
          path="/"
          element={
            <PageTransition>
              <LandingPage />
            </PageTransition>
          }
        />
        <Route
          path="/login"
          element={
            <PageTransition>
              <AuthLogin />
            </PageTransition>
          }
        />
        <Route
          path="/daftar"
          element={
            <PageTransition>
              <AuthRegister />
            </PageTransition>
          }
        />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />
        <Route path="/preview" element={<PreviewPage />} />

        {/* Student Portal */}
        <Route
          path="/siswa"
          element={
            <ProtectedStudentRoute>
              <PageTransition>
                <StudentPortal />
              </PageTransition>
            </ProtectedStudentRoute>
          }
        />

        {/* Tutor Portal */}
        <Route
          path="/tutor"
          element={
            <ProtectedTutorRoute>
              <PageTransition>
                <TutorPortal />
              </PageTransition>
            </ProtectedTutorRoute>
          }
        />

        {/* Admin CMS Panel (Dashboard & data legacy) */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <PageTransition>
                <AdminLayout />
              </PageTransition>
            </ProtectedAdminRoute>
          }
        >
          <Route index element={<Navigate to="/admin/akun/hero" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="siswa" element={<AdminStudents />} />

          {/* Redirect menu lama ke editor visual section terkait */}
          <Route path="tema" element={<Navigate to="/admin/akun/tema" replace />} />
          <Route path="hero" element={<Navigate to="/admin/akun/hero" replace />} />
          <Route path="profil" element={<Navigate to="/admin/akun/tentang" replace />} />
          <Route path="fitur" element={<Navigate to="/admin/akun/keunggulan" replace />} />
          <Route path="galeri" element={<Navigate to="/admin/akun/galeri" replace />} />
          <Route path="kontak" element={<Navigate to="/admin/akun/kontak" replace />} />
        </Route>

        {/* Full CMS Studio — tampilan editor penuh ala Pratinjau CMS EduA */}
        <Route
          path="/admin/akun"
          element={
            <ProtectedAdminRoute>
              <Navigate to="/admin/akun/hero" replace />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/akun/:section"
          element={
            <ProtectedAdminRoute>
              <PageTransition>
                <AdminAccount />
              </PageTransition>
            </ProtectedAdminRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
    </Suspense>
  );
}

function AppShell() {
  const location = useLocation();
  const showCsChat =
    !location.pathname.startsWith('/admin') &&
    !location.pathname.startsWith('/siswa') &&
    !location.pathname.startsWith('/tutor');

  return (
    <>
      <AnimatedRoutes />
      {showCsChat && <EduAChatWidget />}
    </>
  );
}

export function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </SiteProvider>
  );
}
export default App;
