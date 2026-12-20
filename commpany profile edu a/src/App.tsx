import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SiteProvider } from '@/services/siteContext';
import { TOKEN_KEY, getStoredUser } from '@/services/api';

import LandingPage from '@/pages/LandingPage';
import AuthLogin from '@/pages/auth/AuthLogin';
import AuthRegister from '@/pages/auth/AuthRegister';
import StudentPortal from '@/pages/student/StudentPortal';
import TutorPortal from '@/pages/tutor/TutorPortal';

import AdminLayout from '@/pages/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminStudents from '@/pages/admin/AdminStudents';
import AdminTheme from '@/pages/admin/AdminTheme';
import AdminHeroButtons from '@/pages/admin/AdminHeroButtons';
import AdminProfileVisiMisi from '@/pages/admin/AdminProfileVisiMisi';
import AdminFeatures from '@/pages/admin/AdminFeatures';
import AdminGallery from '@/pages/admin/AdminGallery';
import AdminContact from '@/pages/admin/AdminContact';
import AdminMessages from '@/pages/admin/AdminMessages';
import AdminAccount from '@/pages/admin/AdminAccount';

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

        {/* Admin CMS Panel */}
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
          <Route index element={<AdminDashboard />} />
          <Route path="siswa" element={<AdminStudents />} />
          <Route path="tema" element={<AdminTheme />} />
          <Route path="hero" element={<AdminHeroButtons />} />
          <Route path="profil" element={<AdminProfileVisiMisi />} />
          <Route path="fitur" element={<AdminFeatures />} />
          <Route path="galeri" element={<AdminGallery />} />
          <Route path="kontak" element={<AdminContact />} />
          <Route path="pesan" element={<AdminMessages />} />
          <Route path="akun" element={<AdminAccount />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </SiteProvider>
  );
}

export default App;
