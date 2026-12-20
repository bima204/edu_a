import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Student Pages
import { LoginStudent } from './Page/student/LoginStudent';
import { AudioCheck } from './Page/student/AudioCheck';
import { RoomScan } from './Page/student/RoomScan';
import { ExamInstructions } from './Page/student/ExamInstructions';
import { ExamCBT } from './Page/student/ExamCBT';
import { ResultReport } from './Page/student/ResultReport';

// Proctor Pages
import { LoginProctor } from './Page/proctor/LoginProctor';
import { DashboardProctor } from './Page/proctor/DashboardProctor';
import { ParticipantManager } from './Page/proctor/ParticipantManager';
import { TokenManager } from './Page/proctor/TokenManager';
import { QuestionBank } from './Page/proctor/QuestionBank';
import { ScoreRecap } from './Page/proctor/ScoreRecap';
import { SettingsProctor } from './Page/proctor/SettingsProctor';
import { AudioManager } from './Page/proctor/AudioManager';

// Error Page
import { SebForbidden } from './Page/error/SebForbidden';
import { LanguageProvider } from './services/languageContext';
import { ThemeProvider } from './services/themeContext';

function isTokenValid(tokenKey: string): boolean {
  const token = localStorage.getItem(tokenKey);
  if (!token) return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      localStorage.removeItem(tokenKey);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function StudentProtectedRoute({ children }: { children: React.ReactElement }) {
  if (!isTokenValid('student_token') || !localStorage.getItem('student_info')) {
    return <Navigate to="/student/login" replace />;
  }
  return children;
}

function ProctorProtectedRoute({ children }: { children: React.ReactElement }) {
  if (!isTokenValid('proctor_token')) {
    return <Navigate to="/proctor/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <BrowserRouter>
        <Routes>
        {/* Student Exam Routes */}
        <Route path="/" element={<Navigate to="/student/login" replace />} />
        <Route path="/student/login" element={<LoginStudent />} />
        <Route path="/student/audio-check" element={<StudentProtectedRoute><AudioCheck /></StudentProtectedRoute>} />
        <Route path="/student/room-scan" element={<StudentProtectedRoute><RoomScan /></StudentProtectedRoute>} />
        <Route path="/student/instructions" element={<Navigate to="/student/room-scan" replace />} />
        <Route path="/student/exam" element={<StudentProtectedRoute><ExamCBT /></StudentProtectedRoute>} />
        <Route path="/student/result" element={<StudentProtectedRoute><ResultReport /></StudentProtectedRoute>} />

        {/* Proctor Portal Routes */}
        <Route path="/proctor/login" element={<LoginProctor />} />
        <Route path="/proctor/dashboard" element={<ProctorProtectedRoute><DashboardProctor /></ProctorProtectedRoute>} />
        <Route path="/proctor/peserta" element={<ProctorProtectedRoute><ParticipantManager /></ProctorProtectedRoute>} />
        <Route path="/proctor/tokens" element={<ProctorProtectedRoute><TokenManager /></ProctorProtectedRoute>} />
        <Route path="/proctor/token" element={<Navigate to="/proctor/tokens" replace />} />
        <Route path="/proctor/bank" element={<ProctorProtectedRoute><QuestionBank /></ProctorProtectedRoute>} />
        <Route path="/proctor/audio" element={<ProctorProtectedRoute><AudioManager /></ProctorProtectedRoute>} />
        <Route path="/proctor/recap" element={<ProctorProtectedRoute><ScoreRecap /></ProctorProtectedRoute>} />
        <Route path="/proctor/settings" element={<ProctorProtectedRoute><SettingsProctor /></ProctorProtectedRoute>} />

        {/* Security & Error Routes */}
        <Route path="/seb-forbidden" element={<SebForbidden />} />

        {/* Catch All Fallback */}
        <Route path="*" element={<Navigate to="/student/login" replace />} />
      </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </LanguageProvider>
  );
}
