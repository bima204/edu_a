import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bookmark, ChevronLeft, ChevronRight, Grid, Send, AlertCircle, Check, Loader2, LayoutGrid, X } from 'lucide-react';
import { db, type QuestionItem, type PassageItem, type UserAnswerItem } from '../../services/db';
import { startAutoSync, stopAutoSync, flushSyncQueue } from '../../services/syncQueue';
import { StrictAudioPlayer } from '../../components/exam/StrictAudioPlayer';
import { SplitReadingView } from '../../components/exam/SplitReadingView';
import { SectionTimer } from '../../components/exam/SectionTimer';
import { SectionBreakModal } from './SectionBreakModal';
import api from '../../services/api';
import { useLanguage } from '../../services/languageContext';
import {
  captureScreenStreamCompressed,
  captureVideoFrameCompressed,
  detectSuspiciousObjects,
  stopActiveScreenStream,
} from '../../services/proctoringCapture';

export const ExamCBT: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<number>(1);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [passages, setPassages] = useState<Record<number, PassageItem>>({});
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userAnswersMap, setUserAnswersMap] = useState<Record<number, UserAnswerItem>>({});
  const [breakModalOpen, setBreakModalOpen] = useState(false);
  const [incompleteModalOpen, setIncompleteModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(3);
  const [manualGridOpen, setManualGridOpen] = useState<boolean>(false);
  
  // Anti-Cheating State: Tab-switch & blur detection
  const [violationCount, setViolationCount] = useState<number>(0);
  const [violationModalOpen, setViolationModalOpen] = useState<boolean>(false);
  const MAX_VIOLATIONS = 3;
  const lastViolationAtRef = React.useRef<number>(0);
  const proctorVideoRef = React.useRef<HTMLVideoElement | null>(null);
  const proctorStreamRef = React.useRef<MediaStream | null>(null);
  const [cameraBlockedError, setCameraBlockedError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem('edua_room_scan_ok') !== '1') {
      navigate('/student/room-scan', { replace: true });
    }
  }, [navigate]);

  const getSectionLabel = useCallback((sec: number) => {
    if (sec === 1) return 'Listening';
    if (sec === 2) return 'Structure';
    return 'Reading';
  }, []);

  const sendPeriodicSnapshot = useCallback(async (kind: 'webcam' | 'anomaly', customNote?: string) => {
    const secLabel = getSectionLabel(activeSection);
    const qLabel = `Soal #${currentIndex + 1}`;
    const defaultNote = `Saat mengerjakan ${secLabel} (${qLabel})`;
    try {
      if (proctorVideoRef.current) {
        const img = captureVideoFrameCompressed(proctorVideoRef.current, 360, 0.35);
        if (img) {
          const ai = await detectSuspiciousObjects(proctorVideoRef.current, { flagNoPerson: true });
          const isAnom = kind === 'anomaly' || ai.suspicious.length > 0;
          await api.post('/exam/proctoring-snapshot', {
            image_data: img,
            jenis: kind,
            detected_objects: ai.suspicious,
            is_anomaly: isAnom,
            catatan: customNote
              ? customNote
              : ai.suspicious.length > 0
              ? `${secLabel} (${qLabel}) — Terdeteksi: ${ai.suspicious.join(', ')}`
              : defaultNote,
          });
        }
      }

      const screenImg = await captureScreenStreamCompressed(480, 0.35);
      if (screenImg) {
        await api.post('/exam/proctoring-snapshot', {
          image_data: screenImg,
          jenis: kind === 'anomaly' ? 'anomaly' : 'screen',
          is_anomaly: kind === 'anomaly',
          catatan: customNote || `Layar saat mengerjakan ${secLabel} (${qLabel})`,
        });
      }
    } catch {
      // Non-blocking: never interrupt exam flow
    }
  }, [activeSection, currentIndex, getSectionLabel]);

  useEffect(() => {
    let active = true;
    async function initProctorCam() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraBlockedError('Perangkat atau browser ini tidak mendukung akses kamera pengawasan.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        setCameraBlockedError(null);
        proctorStreamRef.current = stream;
        if (proctorVideoRef.current) {
          proctorVideoRef.current.srcObject = stream;
          await proctorVideoRef.current.play().catch(() => {});
        }
      } catch {
        setCameraBlockedError('Izin kamera ditolak atau kamera tidak ditemukan. Ujian tidak dapat dilanjutkan tanpa kamera aktif.');
      }
    }
    initProctorCam();

    const interval = setInterval(() => {
      if (countdown === null && !isSubmitting) {
        sendPeriodicSnapshot('webcam');
      }
    }, 75000);

    return () => {
      active = false;
      clearInterval(interval);
      if (proctorStreamRef.current) {
        proctorStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      stopActiveScreenStream();
    };
  }, [countdown, isSubmitting, sendPeriodicSnapshot]);
  
  // Track audio play state per-question in Section 1 (Strict 1x Play yang persisten)
  const [playedAudioMap, setPlayedAudioMap] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem('stbtoefl_played_audios');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const markAudioAsPlayed = useCallback((qId: number) => {
    setPlayedAudioMap((prev) => {
      if (prev[qId]) return prev;
      const updated = { ...prev, [qId]: true };
      try {
        localStorage.setItem('stbtoefl_played_audios', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, []);

  const studentInfoStr = localStorage.getItem('student_info');
  const studentInfo = studentInfoStr ? JSON.parse(studentInfoStr) : null;

  const [examUiSettings, setExamUiSettings] = useState({
    audioAutoPlay: true,
    strictOnePlay: true,
    examFontSize: 'normal' as 'normal' | 'medium' | 'large',
    examTheme: 'light' as 'light' | 'warm' | 'dark',
    showQuestionGrid: true,
    compactView: false,
    offlineMode: false,
  });

  useEffect(() => {
    api.get('/system/public-config').then((res) => {
      if (res.data) {
        const cfg = {
          audioAutoPlay: res.data.audioAutoPlay !== undefined ? Boolean(res.data.audioAutoPlay) : true,
          strictOnePlay: res.data.strictOnePlay !== undefined ? Boolean(res.data.strictOnePlay) : true,
          examFontSize: (res.data.examFontSize || 'normal') as any,
          examTheme: (res.data.examTheme || 'light') as any,
          showQuestionGrid: res.data.showQuestionGrid !== undefined ? Boolean(res.data.showQuestionGrid) : true,
          compactView: res.data.compactView !== undefined ? Boolean(res.data.compactView) : false,
          offlineMode: res.data.offlineMode !== undefined ? Boolean(res.data.offlineMode) : false,
        };
        setExamUiSettings(cfg);
        localStorage.setItem('stbtoefl_exam_ui_settings', JSON.stringify(cfg));
      }
    }).catch(() => {
      try {
        const cached = localStorage.getItem('stbtoefl_exam_ui_settings');
        if (cached) setExamUiSettings(JSON.parse(cached));
      } catch (e) {}
    });
  }, []);

  const loadExamData = useCallback(async () => {
    try {
      const allQ = await db.questions.where('nomor_section').equals(activeSection).toArray();
      setQuestions(allQ);
      setCurrentIndex(0);

      if (activeSection === 3) {
        const allPassages = await db.passages.toArray();
        const pMap: Record<number, PassageItem> = {};
        allPassages.forEach((p) => {
          pMap[p.id] = p;
        });
        setPassages(pMap);
      }

      const allAns = await db.userAnswers.toArray();
      const ansMap: Record<number, UserAnswerItem> = {};
      allAns.forEach((a) => {
        ansMap[a.soal_id] = a;
      });
      setUserAnswersMap(ansMap);
    } catch (err) {
      console.error('[LOAD EXAM DATA ERROR]', err);
    }
  }, [activeSection]);

  useEffect(() => {
    loadExamData();
    startAutoSync(10000);

    return () => {
      stopAutoSync();
    };
  }, [loadExamData]);

  useEffect(() => {
    setCountdown(3);
  }, [activeSection]);

  useEffect(() => {
    if (countdown === null) return;
    
    if (countdown > 1) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 1) {
      const timer = setTimeout(() => setCountdown(null), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Anti-Back Navigation & Prevent Refresh/Close
  useEffect(() => {
    // Prevent Back Button
    const preventBack = () => {
      window.history.pushState(null, '', window.location.href);
    };
    
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', preventBack);

    // Prevent Page Refresh / Close Tab
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = ''; 
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Anti-Cheating: Deteksi berpindah tab / jendela aplikasi lain (dengan cooldown 2 detik agar blur + visibilitychange tidak dobel)
    const handleWindowBlur = () => {
      if (countdown === null && !isSubmitting) {
        const now = Date.now();
        if (now - lastViolationAtRef.current < 2000) return;
        lastViolationAtRef.current = now;
        sendPeriodicSnapshot('anomaly', 'Peserta berpindah tab / keluar jendela ujian');
        setViolationCount((prev) => {
          const next = prev + 1;
          setViolationModalOpen(true);
          if (next >= MAX_VIOLATIONS) {
            setTimeout(() => {
              handleFinalSubmit();
            }, 2000);
          }
          return next;
        });
      }
    };

    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('popstate', preventBack);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [countdown, isSubmitting]);

  const handleSelectOption = async (optionLetter: string) => {
    if (!currentQuestion) return;

    const soalId = currentQuestion.id;
    const existing = userAnswersMap[soalId];

    const updatedItem: UserAnswerItem = {
      soal_id: soalId,
      jawaban_dipilih: optionLetter,
      is_flagged: existing ? existing.is_flagged : false,
      stempel_waktu_klien: Date.now(),
      synced: 0,
    };

    await db.userAnswers.put(updatedItem, soalId);
    setUserAnswersMap((prev) => ({ ...prev, [soalId]: updatedItem }));
    flushSyncQueue();
  };

  const handleToggleFlag = async () => {
    if (!currentQuestion) return;

    const soalId = currentQuestion.id;
    const existing = userAnswersMap[soalId];

    const updatedItem: UserAnswerItem = {
      soal_id: soalId,
      jawaban_dipilih: existing ? existing.jawaban_dipilih : null,
      is_flagged: existing ? !existing.is_flagged : true,
      stempel_waktu_klien: Date.now(),
      synced: 0,
    };

    await db.userAnswers.put(updatedItem, soalId);
    setUserAnswersMap((prev) => ({ ...prev, [soalId]: updatedItem }));
    flushSyncQueue();
  };

  const getSectionDuration = () => {
    if (activeSection === 1) return 35 * 60;
    if (activeSection === 2) return 25 * 60;
    return 55 * 60;
  };

  const getSectionName = (secNum: number) => {
    if (secNum === 1) return 'Section 1: Listening Comprehension';
    if (secNum === 2) return 'Section 2: Structure & Written Expression';
    return 'Section 3: Reading Comprehension';
  };

  const handleNextSection = (isTimeUp: boolean = false) => {
    if (!isTimeUp) {
      const allAnswered = questions.every(q => {
        const ans = userAnswersMap[q.id]?.jawaban_dipilih;
        return ans && ans.trim() !== "";
      });
      if (!allAnswered) {
        setIncompleteModalOpen(true);
        return;
      }
    }

    if (activeSection === 1 || activeSection === 2) {
      sendPeriodicSnapshot('webcam', `Diambil setelah selesai ${getSectionLabel(activeSection)}`);
      setBreakModalOpen(true);
    } else {
      handleFinalSubmit();
    }
  };

  const handleProceedFromBreak = () => {
    setBreakModalOpen(false);
    setActiveSection((prev) => prev + 1);
  };

  const handleFinalSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      await sendPeriodicSnapshot('webcam', `Diambil setelah selesai ${getSectionLabel(activeSection)}`);
      await flushSyncQueue();
      const res = await api.post('/exam/submit');
      localStorage.removeItem('stbtoefl_played_audios');
      localStorage.setItem('student_result', JSON.stringify(res.data.result));
      navigate('/student/result');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal mengirimkan lembar ujian. Mengalihkan ke hasil...');
      localStorage.removeItem('stbtoefl_played_audios');
      navigate('/student/result');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Anti-Cheating: Deteksi beralih tab & proteksi sebelum reload
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const now = Date.now();
        if (now - lastViolationAtRef.current < 2000) return;
        lastViolationAtRef.current = now;
        sendPeriodicSnapshot('anomaly', 'Peserta berpindah tab / meminimalkan browser');
        setViolationCount((prev) => {
          const next = prev + 1;
          setViolationModalOpen(true);
          if (next >= MAX_VIOLATIONS) {
            setTimeout(() => {
              handleFinalSubmit();
            }, 1000);
          }
          return next;
        });
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Ujian TOEFL sedang berlangsung! Yakin ingin meninggalkan halaman?';
      return e.returnValue;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? userAnswersMap[currentQuestion.id] : null;

  // Navigasi soal yang otomatis mengunci audio jika berpindah (sekali putar, jika ke next ya sudah wasalam)
  const handleNavigateToQuestion = (targetIndex: number) => {
    if (targetIndex === currentIndex) return;
    if (activeSection === 1 && currentQuestion?.id) {
      markAudioAsPlayed(currentQuestion.id);
    }
    setCurrentIndex(targetIndex);
  };

  // Audio khusus per nomor soal aktif (1 soal = 1 audio)
  const currentQuestionAudio = React.useMemo(() => {
    if (activeSection !== 1 || !currentQuestion?.berkas_audio) return null;
    let audio = String(currentQuestion.berkas_audio).trim();
    if (!audio) return null;
    if (audio.startsWith('http') || audio.startsWith('/')) return audio;
    if (!/\.[a-zA-Z0-9]+$/.test(audio)) {
      audio = `${audio}.wav`;
    }
    return `/static/audio/${audio}`;
  }, [currentQuestion, activeSection]);

  const answeredCount = Object.values(userAnswersMap).filter(a => a.jawaban_dipilih && questions.some(q => q.id === a.soal_id)).length;
  const totalQCount = questions.length;

  const theme = examUiSettings.examTheme || 'light';

  const pageThemeClass = theme === 'warm'
    ? 'bg-[#F5EFEB] text-[#3E2723]'
    : theme === 'dark'
    ? 'bg-[#0B1120] text-slate-100'
    : 'bg-slate-50 text-slate-900';

  const sidebarThemeClass = theme === 'warm'
    ? 'bg-[#FAF7F0] border-[#E2D9CC] text-[#3E2723]'
    : theme === 'dark'
    ? 'bg-[#1E293B] border-slate-700 text-slate-100'
    : 'bg-white border-slate-200/80';

  const sidebarTitleClass = theme === 'dark' ? 'text-white' : theme === 'warm' ? 'text-[#3E2723]' : 'text-slate-800';
  const sidebarSubClass = theme === 'dark' ? 'text-slate-400' : theme === 'warm' ? 'text-[#795548]' : 'text-slate-500';

  const summaryThemeClass = theme === 'warm'
    ? 'bg-[#EFE8DD] border-[#DDD1C0] text-[#5D4037]'
    : theme === 'dark'
    ? 'bg-[#0F172A] border-slate-700 text-slate-300'
    : 'bg-blue-50/80 border-blue-100 text-blue-800';

  const prevBtnClass = theme === 'warm'
    ? 'bg-[#FAF7F0] text-[#5D4037] border-[#DDD1C0] hover:bg-[#F5EFEB]'
    : theme === 'dark'
    ? 'bg-[#1E293B] text-slate-200 border-slate-700 hover:bg-slate-800'
    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50';

  const flagBtnClass = theme === 'dark'
    ? (currentAnswer?.is_flagged ? 'border-amber-400 text-amber-300 bg-amber-950/50 shadow-xs ring-2 ring-amber-400/40' : 'border-amber-500/70 text-amber-400 hover:bg-slate-800 bg-[#1E293B] shadow-xs')
    : theme === 'warm'
    ? (currentAnswer?.is_flagged ? 'border-[#B45309] text-[#B45309] bg-amber-100/60 shadow-xs ring-2 ring-amber-400/40' : 'border-[#D97706] text-[#B45309] hover:bg-amber-100/40 bg-[#FAF7F0] shadow-xs')
    : (currentAnswer?.is_flagged ? 'border-[#f59e0b] text-[#f59e0b] bg-amber-50 shadow-xs ring-2 ring-amber-300/40' : 'border-[#f59e0b] text-[#f59e0b] hover:bg-amber-50/60 bg-white shadow-xs');

  const finishSectionBtnClass = theme === 'dark'
    ? 'bg-blue-950/60 hover:bg-blue-950/80 border-blue-800/60 text-blue-300'
    : theme === 'warm'
    ? 'bg-[#ECE2D4] hover:bg-[#E2D4C3] border-[#D7C4AF] text-[#6D4C41]'
    : 'bg-blue-50 hover:bg-blue-100/90 border-blue-200 text-blue-800';

  return (
    <div className={`min-h-screen flex flex-col font-sans selection:bg-[#1E3A8A] selection:text-white transition-colors duration-200 ${pageThemeClass}`}>
      <video ref={proctorVideoRef} playsInline muted className="hidden" />
      {cameraBlockedError && (
        <div className="fixed inset-0 z-[120] bg-slate-900/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 text-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-700 font-extrabold text-lg">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <span>Kamera Wajib Aktif</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{cameraBlockedError}</p>
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-900 space-y-1">
              <div className="font-bold">Langkah yang harus dilakukan:</div>
              <p>1. Izinkan akses kamera (Allow) di pengaturan browser lalu muat ulang halaman.</p>
              <p>2. Jika perangkat tidak berkamera, gunakan HP/laptop lain dan hubungi <strong>Admin untuk Reset Sesi Login</strong>.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/student/room-scan')}
              className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold cursor-pointer"
            >
              Kembali ke Verifikasi Kamera
            </button>
          </div>
        </div>
      )}
      {/* Header EduA Exam Royal Blue */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#1a3a8f] to-[#244db8] text-white px-6 py-3.5 flex flex-col md:flex-row items-center justify-between shadow-md shadow-blue-950/20 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-sm border border-white/30 overflow-hidden">
            <img src="/logo-edua.png" alt="Logo EduA Indonesia" className="w-full h-full object-contain" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-wide">EduA Exam</span>
            <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-white/15 border border-white/30 tracking-wider">
              ONLINE PROCTORED
            </span>
            {examUiSettings.offlineMode && (
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded border border-blue-200/50 bg-blue-950/50 tracking-wider text-blue-100">
                OFFLINE CACHED
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-sm md:text-base font-medium">{getSectionName(activeSection)}</span>
          <div className="flex items-center gap-2 border border-white/30 rounded-md px-3 py-1.5 bg-white/10">
            {/* simple icon */}
            <svg className="w-4 h-4 text-blue-200" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span className="font-mono font-bold text-lg tracking-wider">
               <SectionTimer
                  durationSeconds={getSectionDuration()}
                  onTimeUp={() => handleNextSection(true)}
                  sectionName={getSectionName(activeSection)}
                  theme="transparent"
                  isPaused={countdown !== null}
                />
            </span>
          </div>
        </div>

        <div className="text-right flex items-center gap-3">
          <button
            type="button"
            onClick={() => setManualGridOpen(!manualGridOpen)}
            className={`${examUiSettings.showQuestionGrid ? 'lg:hidden' : ''} flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold border border-blue-400/50 transition-all cursor-pointer shadow-xs`}
            title="Buka / Tutup Palet Nomor Soal"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>{manualGridOpen ? 'Tutup Soal' : `Nomor Soal (${answeredCount}/${totalQCount})`}</span>
          </button>

          <div className="hidden md:block">
            <p className="text-sm font-bold">{studentInfo?.nama_lengkap || 'Peserta'}</p>
            <p className="text-[11px] text-blue-100">
              {studentInfo?.telepon || studentInfo?.email || 'Peserta Online'} • Online Exam
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <div className={`flex-1 flex flex-col lg:flex-row w-full max-w-[1720px] 2xl:max-w-[1880px] mx-auto items-stretch transition-all ${
        examUiSettings.compactView 
          ? 'p-2 sm:p-4 lg:p-4 gap-4' 
          : 'p-4 sm:p-6 lg:p-8 2xl:px-10 gap-6 lg:gap-8'
      }`}>
        {/* Left Column */}
        <main className="flex-1 flex flex-col gap-6 min-w-0 justify-between">
          {questions.length === 0 ? (
            <div className={`text-center py-20 rounded-3xl border p-8 shadow-sm ${sidebarThemeClass}`}>
              <AlertCircle className="w-12 h-12 text-blue-700 mx-auto mb-4 animate-bounce" />
              <h3 className={`text-lg font-bold ${sidebarTitleClass}`}>Memuat Instrumen Soal Ujian...</h3>
            </div>
          ) : (
            <>
              {activeSection === 1 && currentQuestionAudio && (
                <StrictAudioPlayer 
                  key={currentQuestion?.id || currentIndex}
                  audioSrc={currentQuestionAudio} 
                  autoPlay={examUiSettings.audioAutoPlay && countdown === null} 
                  questionNumber={currentIndex + 1}
                  partName={currentQuestion?.nama_bagian}
                  isAlreadyPlayed={Boolean(currentQuestion && playedAudioMap[currentQuestion.id])}
                  allowReplay={!examUiSettings.strictOnePlay}
                  theme={theme}
                  onEnded={() => {
                    if (currentQuestion?.id) {
                      markAudioAsPlayed(currentQuestion.id);
                    }
                  }}
                />
              )}
              {activeSection === 3 && currentQuestion && currentQuestion.wacana_id && passages[currentQuestion.wacana_id] ? (
                <SplitReadingView 
                  passageTitle={passages[currentQuestion.wacana_id].judul} 
                  passageText={passages[currentQuestion.wacana_id].isi_wacana}
                  fontSize={examUiSettings.examFontSize}
                  theme={theme}
                >
                  <QuestionPanelLight 
                    question={currentQuestion} 
                    currentIndex={currentIndex} 
                    currentAnswer={currentAnswer} 
                    onSelectOption={handleSelectOption} 
                    theme={theme}
                    fontSize={examUiSettings.examFontSize}
                    compact={examUiSettings.compactView}
                  />
                </SplitReadingView>
              ) : (
                <QuestionPanelLight 
                  question={currentQuestion} 
                  currentIndex={currentIndex} 
                  currentAnswer={currentAnswer} 
                  onSelectOption={handleSelectOption} 
                  theme={theme}
                  fontSize={examUiSettings.examFontSize}
                  compact={examUiSettings.compactView}
                />
              )}
              
              {/* Footer navigation */}
              <div className="flex items-center justify-between gap-3 mt-4 pt-2">
                <button
                  onClick={() => handleNavigateToQuestion(Math.max(0, currentIndex - 1))}
                  disabled={currentIndex === 0}
                  className={`px-5 sm:px-8 py-3 rounded-xl text-sm sm:text-base font-semibold transition-all border disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer ${prevBtnClass}`}
                >
                  {t('prevQuestionBtn')}
                </button>
                <button
                  onClick={handleToggleFlag}
                  className={`px-6 sm:px-10 py-3 rounded-xl text-sm sm:text-base font-semibold transition-all border cursor-pointer ${flagBtnClass}`}
                >
                  {t('doubtfulBtn')}
                </button>
                {currentIndex < questions.length - 1 ? (
                  <button
                    onClick={() => handleNavigateToQuestion(Math.min(questions.length - 1, currentIndex + 1))}
                    className="px-6 sm:px-9 py-3 rounded-xl text-sm sm:text-base font-semibold transition-all bg-blue-700 hover:bg-blue-800 text-white shadow-sm hover:shadow cursor-pointer"
                  >
                    {t('nextQuestionBtn')}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (activeSection === 1 && currentQuestion?.id) {
                        markAudioAsPlayed(currentQuestion.id);
                      }
                      handleNextSection(false);
                    }}
                    disabled={isSubmitting}
                    className="px-6 sm:px-9 py-3 rounded-xl text-sm sm:text-base font-semibold transition-all bg-blue-700 hover:bg-blue-800 text-white shadow-sm hover:shadow cursor-pointer"
                  >
                    {t('finishSectionBtn')} →
                  </button>
                )}
              </div>
            </>
          )}
        </main>

        {/* Mobile Toggleable Slide-Over Drawer (dengan animasi tipis) */}
        <AnimatePresence>
          {manualGridOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setManualGridOpen(false)}
                className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
              />
              <motion.aside
                initial={{ x: '100%', opacity: 0.8 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: '100%', opacity: 0.8 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className={`fixed top-0 right-0 bottom-0 z-50 w-[86vw] max-w-[360px] overflow-y-auto rounded-l-2xl shadow-2xl border p-5 flex flex-col justify-between lg:hidden ${sidebarThemeClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className={`text-base font-bold ${sidebarTitleClass}`}>{t('questionNumberTitle')}</h2>
                    <button
                      type="button"
                      onClick={() => setManualGridOpen(false)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                      aria-label="Tutup Nomor Soal"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <p className={`text-xs mb-4 ${sidebarSubClass}`}>{getSectionName(activeSection)} ({totalQCount} {t('soalText')})</p>

                  <div className={`flex rounded-lg mb-5 text-sm p-3 border ${summaryThemeClass}`}>
                    <div className="flex-1 text-center font-bold border-r border-current/20">{answeredCount} {t('finishedCount')}</div>
                    <div className="flex-1 text-center font-medium opacity-80">{totalQCount - answeredCount} {t('emptyCount')}</div>
                  </div>

                  <div className="grid grid-cols-5 gap-2 mb-6 max-h-[60vh] overflow-y-auto p-1">
                    {questions.map((q, index) => {
                      const ans = userAnswersMap[q.id];
                      const isAnswered = Boolean(ans && ans.jawaban_dipilih);
                      const isFlagged = Boolean(ans && ans.is_flagged);
                      const isCurrent = index === currentIndex;

                      let btnClass = theme === 'dark'
                        ? 'bg-[#0F172A] border border-slate-700 text-slate-300 hover:border-slate-500'
                        : theme === 'warm'
                        ? 'bg-[#FDFBF7] border border-[#E5DACD] text-[#5D4037] hover:border-[#8D5B4C]'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-400';

                      if (isFlagged) {
                        btnClass = 'bg-amber-500 text-white font-bold border-amber-500 shadow-xs';
                      } else if (isAnswered) {
                        btnClass = 'bg-blue-700 text-white font-bold border-blue-700 shadow-xs';
                      }

                      if (isCurrent && !isAnswered && !isFlagged) {
                        btnClass = theme === 'dark'
                          ? 'bg-[#0F172A] border-2 border-blue-400 text-blue-400 font-bold shadow-xs'
                          : theme === 'warm'
                          ? 'bg-[#FAF7F0] border-2 border-[#8D5B4C] text-[#8D5B4C] font-bold shadow-xs'
                          : 'bg-white border-2 border-blue-700 text-blue-800 font-bold shadow-xs';
                      } else if (isCurrent) {
                        btnClass += ' ring-2 ring-offset-2 ring-blue-700 font-black';
                      }

                      return (
                        <button
                          key={q.id}
                          onClick={() => {
                            handleNavigateToQuestion(index);
                            setManualGridOpen(false);
                          }}
                          className={`h-10 rounded-lg text-xs font-semibold transition-all flex items-center justify-center text-center select-none leading-none cursor-pointer ${btnClass}`}
                        >
                          {index + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Right Sidebar (Desktop sticky sidebar) */}
        {(examUiSettings.showQuestionGrid || manualGridOpen) && (
          <aside className={`hidden lg:flex lg:w-[340px] xl:w-[380px] 2xl:w-[420px] rounded-2xl shadow-xs shrink-0 border p-6 flex-col justify-between h-fit sticky top-[90px] transition-all ${sidebarThemeClass}`}>
            <div>
              <h2 className={`text-lg font-bold ${sidebarTitleClass}`}>{t('questionNumberTitle')}</h2>
              <p className={`text-sm mb-4 ${sidebarSubClass}`}>{getSectionName(activeSection)} ({totalQCount} {t('soalText')})</p>
              
              <div className={`flex rounded-lg mb-5 text-sm p-3 border ${summaryThemeClass}`}>
                 <div className="flex-1 text-center font-bold border-r border-current/20">{answeredCount} {t('finishedCount')}</div>
                 <div className="flex-1 text-center font-medium opacity-80">{totalQCount - answeredCount} {t('emptyCount')}</div>
              </div>

            <div className="grid grid-cols-5 gap-2 lg:gap-2.5 mb-6 max-h-[500px] overflow-y-auto p-2 pr-3">
              {questions.map((q, index) => {
                const ans = userAnswersMap[q.id];
                const isAnswered = Boolean(ans && ans.jawaban_dipilih);
                const isFlagged = Boolean(ans && ans.is_flagged);
                const isCurrent = index === currentIndex;

                let btnClass = theme === 'dark'
                  ? 'bg-[#0F172A] border border-slate-700 text-slate-300 hover:border-slate-500'
                  : theme === 'warm'
                  ? 'bg-[#FDFBF7] border border-[#E5DACD] text-[#5D4037] hover:border-[#8D5B4C]'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-400';

                if (isFlagged) {
                  btnClass = 'bg-amber-500 text-white font-bold border-amber-500 shadow-xs';
                } else if (isAnswered) {
                  btnClass = 'bg-blue-700 text-white font-bold border-blue-700 shadow-xs';
                }
                
                if (isCurrent && !isAnswered && !isFlagged) {
                  btnClass = theme === 'dark'
                    ? 'bg-[#0F172A] border-2 border-blue-400 text-blue-400 font-bold shadow-xs'
                    : theme === 'warm'
                    ? 'bg-[#FAF7F0] border-2 border-[#8D5B4C] text-[#8D5B4C] font-bold shadow-xs'
                    : 'bg-white border-2 border-blue-700 text-blue-800 font-bold shadow-xs';
                } else if (isCurrent) {
                  btnClass += ' ring-2 ring-offset-2 ring-blue-700 font-black';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      handleNavigateToQuestion(index);
                      setManualGridOpen(false);
                    }}
                    className={`h-10 sm:h-11 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center text-center select-none leading-none cursor-pointer ${btnClass}`}
                  >
                    <span className="flex items-center justify-center text-center leading-none select-none">
                      {index + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => {
              if (activeSection === 1 && currentQuestion?.id) {
                markAudioAsPlayed(currentQuestion.id);
              }
              handleNextSection(false);
            }}
            disabled={isSubmitting}
            className={`w-full py-3.5 rounded-xl border font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.99] ${finishSectionBtnClass}`}
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>{t('finishSectionBtn')} {activeSection}</span>
            )}
          </button>
        </aside>
        )}
      </div>

      <SectionBreakModal isOpen={breakModalOpen} completedSection={activeSection} nextSectionName={getSectionName(activeSection + 1)} onProceed={handleProceedFromBreak} />

      {/* Incomplete Answers Modal */}
      {incompleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-blue-100 flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{t('incompleteAnswersTitle')}</h3>
            <p className="text-slate-500 mb-8 leading-relaxed">
              {t('incompleteAnswersDesc')}
            </p>
            <button
              onClick={() => setIncompleteModalOpen(false)}
              className="w-full py-3.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl shadow-md shadow-blue-800/20 transition-all active:scale-[0.98] cursor-pointer"
            >
              {t('backToExamBtn')}
            </button>
          </div>
        </div>
      )}

      {/* Anti-Cheating Violation Warning Modal */}
      {violationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-2 border-rose-500 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4 ring-8 ring-rose-50">
              <AlertCircle className="w-8 h-8" />
            </div>
            
            <h3 className="text-xl font-black text-slate-900 mb-2">
              Peringatan Integritas Ujian!
            </h3>
            
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Anda terdeteksi beralih dari jendela / tab ujian! Tindakan ini dilarang selama sesi ujian TOEFL berlangsung.
            </p>

            <div className="w-full bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-6">
              <div className="flex items-center justify-between text-xs font-bold text-rose-800 mb-1.5">
                <span>Pelanggaran Terdeteksi</span>
                <span className="text-sm font-black">{violationCount} / {MAX_VIOLATIONS}</span>
              </div>
              <div className="w-full h-2 bg-rose-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-rose-600 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (violationCount / MAX_VIOLATIONS) * 100)}%` }}
                />
              </div>
              <p className="text-[11px] text-rose-700/80 text-left mt-2">
                {violationCount >= MAX_VIOLATIONS 
                  ? 'Batas pelanggaran telah terlampaui. Ujian Anda otomatis dikumpulkan secara paksa!'
                  : `Peringatan: Jika mencapai ${MAX_VIOLATIONS} kali, sistem akan mengumpulkan ujian Anda secara otomatis.`}
              </p>
            </div>

            {violationCount < MAX_VIOLATIONS && (
              <button
                type="button"
                onClick={() => setViolationModalOpen(false)}
                className="w-full py-3.5 px-6 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm transition-all shadow-lg shadow-rose-600/25 active:scale-98 cursor-pointer"
              >
                Saya Mengerti & Kembali ke Ujian
              </button>
            )}
          </div>
        </div>
      )}

      {countdown !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-10 max-w-sm w-full shadow-2xl border border-blue-100 flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-slate-800 mb-2">{t('examPrepTitle')}</h3>
            <p className="text-sm text-slate-500 mb-6">{t('examStartsIn')}</p>
            <div className="w-24 h-24 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center text-4xl font-bold tabular-nums">
              {countdown}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface QuestionPanelLightProps {
  question: QuestionItem;
  currentIndex: number;
  currentAnswer: UserAnswerItem | null;
  onSelectOption: (option: string) => void;
  theme?: 'light' | 'warm' | 'dark';
  fontSize?: 'normal' | 'medium' | 'large';
  compact?: boolean;
}

const QuestionPanelLight: React.FC<QuestionPanelLightProps> = ({ 
  question, 
  currentIndex, 
  currentAnswer, 
  onSelectOption,
  theme = 'light',
  fontSize = 'normal',
  compact = false
}) => {
  if (!question) return null;

  const options = [
    { letter: 'A', text: question.pilihan_a },
    { letter: 'B', text: question.pilihan_b },
    { letter: 'C', text: question.pilihan_c },
    { letter: 'D', text: question.pilihan_d },
  ];

  const panelTheme = theme === 'warm'
    ? 'bg-[#FAF7F0] border-[#E2D9CC] text-[#3E2723]'
    : theme === 'dark'
    ? 'bg-[#1E293B] border-slate-700 text-slate-100'
    : 'bg-white border-slate-200/80 text-slate-800';

  const badgeTheme = theme === 'warm'
    ? 'text-[#8D5B4C] bg-[#FAF7F0] border-2 border-[#8D5B4C]'
    : theme === 'dark'
    ? 'text-blue-400 bg-[#0F172A] border-2 border-blue-600'
    : 'text-blue-800 bg-blue-50 border-2 border-blue-700';

  const questionTextClass = fontSize === 'large'
    ? 'text-lg sm:text-xl lg:text-2xl font-semibold leading-relaxed mb-4 lg:mb-6'
    : fontSize === 'medium'
    ? 'text-base sm:text-lg lg:text-xl font-semibold leading-relaxed mb-4 lg:mb-6'
    : 'text-sm sm:text-base lg:text-lg font-semibold leading-relaxed mb-4 lg:mb-6';

  const optionTextClass = fontSize === 'large'
    ? 'text-base sm:text-lg lg:text-xl'
    : fontSize === 'medium'
    ? 'text-sm sm:text-base lg:text-lg'
    : 'text-xs sm:text-sm lg:text-base';

  const panelPadding = compact 
    ? 'p-4 sm:p-6 lg:p-6 min-h-[340px] lg:min-h-[380px]' 
    : 'p-6 sm:p-8 lg:p-10 min-h-[400px] lg:min-h-[460px]';

  const optionPadding = compact 
    ? 'p-3 sm:p-3.5 rounded-lg gap-3 sm:gap-4' 
    : 'p-4 sm:p-5 rounded-xl gap-4 sm:gap-5';

  const optionCircle = compact
    ? 'w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm'
    : 'w-9 h-9 sm:w-11 sm:h-11 text-sm sm:text-base';

  const optionSpacing = compact ? 'space-y-2.5 sm:space-y-3' : 'space-y-3 sm:space-y-4';

  return (
    <div className={`rounded-xl lg:rounded-2xl shadow-xs border flex flex-col flex-1 justify-between transition-all ${panelPadding} ${panelTheme}`}>
      <div className={compact ? 'mb-4' : 'mb-6'}>
        <span className={`inline-block text-xs sm:text-sm font-bold px-3 py-1 rounded-lg mb-3 tracking-wide shadow-xs ${badgeTheme}`}>
          SOAL NO. {currentIndex + 1}
        </span>
        <div className={questionTextClass}>
          {question.pertanyaan || <span className="text-slate-400 italic font-normal">Dengarkan narator pada audio...</span>}
        </div>
      </div>

      <div className={`${optionSpacing} mt-auto`}>
        {options.map((opt) => {
          const isSelected = currentAnswer?.jawaban_dipilih === opt.letter;
          
          let optContainer = 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50/50';
          let letterClass = 'bg-slate-100 text-slate-500';

          if (theme === 'warm') {
            if (isSelected) {
              optContainer = 'bg-[#ECE2D4] border-[#8D5B4C] text-[#2C1810] shadow-xs ring-1 ring-[#8D5B4C]';
              letterClass = 'bg-[#8D5B4C] text-white shadow-xs';
            } else {
              optContainer = 'bg-[#FDFBF7] border-[#E5DACD] text-[#4E342E] hover:border-[#D7CCC8] hover:bg-[#F5EFEB]';
              letterClass = 'bg-[#EFE8DD] text-[#795548]';
            }
          } else if (theme === 'dark') {
            if (isSelected) {
              optContainer = 'bg-blue-950/60 border-blue-600 text-white shadow-xs ring-1 ring-blue-600';
              letterClass = 'bg-blue-700 text-white shadow-xs';
            } else {
              optContainer = 'bg-[#0F172A] border-slate-700 text-slate-200 hover:border-slate-600 hover:bg-slate-800';
              letterClass = 'bg-slate-800 text-slate-400';
            }
          } else {
            if (isSelected) {
              optContainer = 'bg-blue-50/80 border-blue-700 text-slate-900 shadow-xs ring-1 ring-blue-700';
              letterClass = 'bg-blue-700 text-white shadow-xs';
            } else {
              optContainer = 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50/50';
              letterClass = 'bg-slate-100 text-slate-500';
            }
          }

          return (
            <div
              key={opt.letter}
              onClick={() => onSelectOption(opt.letter)}
              className={`relative border-2 transition-all cursor-pointer flex items-center ${optionPadding} ${optContainer}`}
            >
              <div className={`rounded-full flex items-center justify-center font-black shrink-0 transition-colors select-none leading-none ${optionCircle} ${letterClass}`}>
                <span className="flex items-center justify-center text-center leading-none select-none">
                  {opt.letter}
                </span>
              </div>
              <div className={`flex-1 font-medium ${optionTextClass}`}>{opt.text}</div>
              {isSelected && (
                <div className={`hidden sm:flex text-xs font-bold items-center gap-1.5 border px-2.5 py-1 rounded-md shadow-xs ${
                  theme === 'dark' 
                    ? 'text-blue-400 border-blue-600 bg-[#0F172A]' 
                    : theme === 'warm'
                    ? 'text-[#8D5B4C] border-[#8D5B4C] bg-[#FAF7F0]'
                    : 'text-blue-800 border-blue-700 bg-white'
                }`}>
                  <Check className="w-3.5 h-3.5 stroke-[3]" /> TERPILIH
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

