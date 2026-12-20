import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Loader2,
  SwitchCamera,
  FileCheck2,
  Headphones,
  Edit3,
  BookOpen,
  ShieldAlert,
} from 'lucide-react';
import { StudentHeader } from '../../components/student/StudentHeader';
import api from '../../services/api';
import { db } from '../../services/db';
import {
  captureVideoFrameCanvas,
  computeFrameDifference,
  detectSuspiciousObjects,
  getDetectionModel,
  setActiveScreenStream,
  stitchPanoramaCompressed,
} from '../../services/proctoringCapture';

const SCAN_ANGLES = [
  { id: 'depan', label: '1. Arah Depan (Wajah & Posisi Duduk)' },
  { id: 'kiri', label: '2. Putar ke Kiri Ruangan' },
  { id: 'kanan', label: '3. Putar ke Kanan Ruangan' },
  { id: 'meja', label: '4. Arahkan ke Meja & Sekitar Perangkat' },
];

export const RoomScan: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [consentChecked, setConsentChecked] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraRetry, setCameraRetry] = useState(0);
  const [aiReady, setAiReady] = useState<'loading' | 'ready' | 'offline'>('loading');

  const [capturedFrames, setCapturedFrames] = useState<HTMLCanvasElement[]>([]);
  const [capturedPreviews, setCapturedPreviews] = useState<string[]>([]);
  const [detectedAlerts, setDetectedAlerts] = useState<string[]>([]);
  const [angleWarning, setAngleWarning] = useState<string | null>(null);
  const [scanningFrame, setScanningFrame] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [panoramaDone, setPanoramaDone] = useState(false);
  const [screenShared, setScreenShared] = useState(false);
  const [startingExam, setStartingExam] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const orientationRef = useRef<{ alpha: number | null; beta: number | null }>({ alpha: null, beta: null });
  const capturedOrientationsRef = useRef<Array<{ alpha: number | null; beta: number | null }>>([]);

  useEffect(() => {
    const onOrient = (ev: DeviceOrientationEvent) => {
      orientationRef.current = { alpha: ev.alpha, beta: ev.beta };
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, []);

  useEffect(() => {
    if (!consentAccepted) return;
    let active = true;

    getDetectionModel().then((m) => {
      if (!active) return;
      setAiReady(m ? 'ready' : 'offline');
    });

    async function startCamera(mode: 'user' | 'environment') {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Browser atau koneksi HTTP ini tidak mendukung akses kamera langsung.');
        return;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCameraReady(false);
      setCameraError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: mode }, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraReady(true);
      } catch {
        setCameraError('Izin kamera ditolak atau kamera yang dipilih tidak tersedia di perangkat ini.');
      }
    }

    startCamera(facingMode);

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [consentAccepted, facingMode, cameraRetry]);

  const handleToggleCamera = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  const currentAngleIndex = capturedFrames.length;
  const isComplete = currentAngleIndex >= SCAN_ANGLES.length;
  const hasBlockedDevice = detectedAlerts.length > 0;

  const handleCaptureAngle = async () => {
    if (!videoRef.current || scanningFrame || isComplete) return;
    setScanningFrame(true);
    setAngleWarning(null);
    try {
      const canvas = captureVideoFrameCanvas(videoRef.current, 240, 180);
      if (!canvas) return;

      for (let i = 0; i < capturedFrames.length; i++) {
        const diff = computeFrameDifference(capturedFrames[i], canvas);
        if (diff < 13) {
          setAngleWarning(
            `Gambar terlalu mirip dengan foto ke-${i + 1}! Putar kamera ke arah "${SCAN_ANGLES[currentAngleIndex]?.label}" lalu ambil ulang.`
          );
          return;
        }
      }

      const curOrient = { ...orientationRef.current };
      if (currentAngleIndex === 2 && curOrient.alpha !== null) {
        const frontAlpha = capturedOrientationsRef.current[0]?.alpha;
        const leftAlpha = capturedOrientationsRef.current[1]?.alpha;
        if (frontAlpha !== null && leftAlpha !== null) {
          const deltaLeft = ((leftAlpha - frontAlpha + 540) % 360) - 180;
          const deltaRight = ((curOrient.alpha - frontAlpha + 540) % 360) - 180;
          if (Math.abs(deltaRight) < 20 || (Math.abs(deltaLeft) > 20 && Math.sign(deltaLeft) === Math.sign(deltaRight))) {
            setAngleWarning(
              'Sensor mendeteksi kamera belum diputar ke sisi Kanan (berlawanan dengan Kiri). Putar ke arah berlawanan lalu ambil foto.'
            );
            return;
          }
        }
      }

      const aiResult = await detectSuspiciousObjects(videoRef.current);
      const updatedAlerts = Array.from(new Set([...detectedAlerts, ...aiResult.suspicious]));
      if (aiResult.suspicious.length > 0) {
        setDetectedAlerts(updatedAlerts);
      }

      capturedOrientationsRef.current = [...capturedOrientationsRef.current, curOrient];
      const nextFrames = [...capturedFrames, canvas];
      setCapturedFrames(nextFrames);
      setCapturedPreviews((prev) => [...prev, canvas.toDataURL('image/jpeg', 0.55)]);

      if (nextFrames.length === SCAN_ANGLES.length) {
        await uploadPanorama(nextFrames, updatedAlerts);
      }
    } finally {
      setScanningFrame(false);
    }
  };

  const uploadPanorama = async (frames: HTMLCanvasElement[], alerts: string[]) => {
    const panoramaData = stitchPanoramaCompressed(frames, 0.38);
    if (!panoramaData) return;

    setUploading(true);
    try {
      await api.post('/exam/proctoring-snapshot', {
        image_data: panoramaData,
        jenis: 'panorama',
        detected_objects: alerts,
        is_anomaly: alerts.length > 0,
        catatan: alerts.length > 0
          ? `Room Scan Diblokir: Terdeteksi ${alerts.join(', ')}`
          : 'Room Scan 4 Arah Bersih',
      });
      setPanoramaDone(true);
    } catch (err) {
      console.error('[PANORAMA UPLOAD ERROR]', err);
      setPanoramaDone(true);
    } finally {
      setUploading(false);
    }
  };

  const handleResetScan = () => {
    setCapturedFrames([]);
    setCapturedPreviews([]);
    setDetectedAlerts([]);
    setAngleWarning(null);
    capturedOrientationsRef.current = [];
    setPanoramaDone(false);
  };

  const handleEnableScreenShare = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      alert('Perangkat/browser ini (mis. HP) tidak mendukung share layar penuh; pengawasan kamera tetap aktif.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 2 },
        audio: false,
      });
      setActiveScreenStream(stream);
      setScreenShared(true);
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        setActiveScreenStream(null);
        setScreenShared(false);
      });
    } catch {
      // cancelled
    }
  };

  const handleStartExam = async () => {
    if (hasBlockedDevice || !cameraReady || !panoramaDone) return;
    setStartingExam(true);
    setStartError(null);
    sessionStorage.setItem('edua_room_scan_ok', '1');

    try {
      const response = await api.get('/exam/prefetch');
      const { questions, passages } = response.data;

      if (questions && Array.isArray(questions)) {
        await db.questions.clear();
        await db.questions.bulkAdd(questions);
      }

      if (passages && Array.isArray(passages)) {
        await db.passages.clear();
        await db.passages.bulkAdd(passages);
      }

      try {
        const cfgRes = await api.get('/system/public-config');
        if (cfgRes.data?.preloadAllAudio && questions && Array.isArray(questions)) {
          const audioFiles = questions
            .filter((q: any) => q.berkas_audio)
            .map((q: any) => {
              let f = String(q.berkas_audio).trim();
              if (!/\.[a-zA-Z0-9]+$/.test(f)) f = `${f}.wav`;
              return f.startsWith('http') || f.startsWith('/') ? f : `/static/audio/${f}`;
            });
          Promise.allSettled(audioFiles.map((src: string) => fetch(src, { cache: 'force-cache' }))).catch(() => {});
        }
      } catch {
        // non-blocking
      }

      localStorage.removeItem('stbtoefl_played_audios');
      navigate('/student/exam');
    } catch (err: any) {
      console.error('[PREFETCH ERROR]', err);
      try {
        const cachedCount = await db.questions.count();
        if (cachedCount > 0) {
          navigate('/student/exam');
          return;
        }
      } catch {
        // ignore
      }
      setStartError(err.response?.data?.message || 'Gagal mengunduh instrumen soal ujian dari peladen.');
    } finally {
      setStartingExam(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex flex-col">
      <StudentHeader subtitle="Persiapan & Scan Ruangan" />

      <main className="flex-1 w-full max-w-5xl mx-auto p-3.5 sm:p-6 lg:p-8 flex flex-col justify-center gap-5">
        {!consentAccepted ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm max-w-3xl mx-auto w-full space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  Petunjuk, Tata Tertib &amp; Persetujuan Ujian
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Satu persetujuan sebelum scan ruangan dan memulai ujian.
                </p>
              </div>
            </div>

            {/* Ringkasan Struktur Ujian (Ringkas & Rapi di HP) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 flex items-center gap-3">
                <Headphones className="w-5 h-5 text-blue-700 shrink-0" />
                <div className="text-xs">
                  <div className="font-bold text-slate-900">1. Listening</div>
                  <div className="text-slate-500">50 Soal · 35 Menit</div>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 flex items-center gap-3">
                <Edit3 className="w-5 h-5 text-blue-700 shrink-0" />
                <div className="text-xs">
                  <div className="font-bold text-slate-900">2. Structure</div>
                  <div className="text-slate-500">40 Soal · 25 Menit</div>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-blue-700 shrink-0" />
                <div className="text-xs">
                  <div className="font-bold text-slate-900">3. Reading</div>
                  <div className="text-slate-500">50 Soal · 55 Menit</div>
                </div>
              </div>
            </div>

            {/* Tata Tertib & Pengawasan */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5 text-xs sm:text-sm text-slate-700">
              <div className="font-bold text-rose-600 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4" /> Tata Tertib &amp; Pengawasan Online
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-blue-700">1.</span>
                <span>Peserta wajib di ruangan tenang &amp; <strong>sendiri</strong>.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-blue-700">2.</span>
                <span><strong>Dilarang</strong> ada HP kedua, monitor/laptop tambahan, atau catatan di meja. Jika terdeteksi AI saat scan, ujian tidak bisa dimulai sebelum disingkirkan.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-blue-700">3.</span>
                <span>Jawaban tersimpan otomatis, waktu tiap section terpisah, dan dilarang pindah tab/aplikasi.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-blue-700">4.</span>
                <span><strong>Khusus Sesi Listening:</strong> Ketika memasuki soal nomor 1, apabila audio belum terdengar secara langsung, harap menunggu beberapa detik karena perangkat sedang mengunduh keseluruhan berkas audio ujian. Pastikan koneksi internet Anda dalam kondisi stabil.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-blue-700">5.</span>
                <span>Foto scan 4 sisi &amp; snapshot berkala dikompres ringan dan <strong>otomatis dihapus setelah 3 hari</strong>.</span>
              </div>
            </div>

            <label className="flex items-start gap-3 cursor-pointer p-3.5 rounded-2xl border border-slate-200 hover:border-blue-300 bg-white">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-blue-700 mt-0.5 cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                Saya menyetujui seluruh tata tertib ujian, struktur pengerjaan, serta izin kamera untuk scan ruangan &amp; pengawasan.
              </span>
            </label>

            <button
              type="button"
              disabled={!consentChecked}
              onClick={() => setConsentAccepted(true)}
              className="w-full py-3.5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
            >
              <span>Setuju &amp; Lanjut Scan Ruangan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
        <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-blue-700 shrink-0" />
                Scan Sekitar Ruangan (4 Arah)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Putar kamera ke 4 sisi ruangan. Jika terdeteksi perangkat lain, singkirkan lalu scan ulang.
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 self-start ${
                aiReady === 'ready'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : aiReady === 'loading'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {aiReady === 'ready'
                ? 'AI Deteksi Perangkat: Aktif'
                : aiReady === 'loading'
                ? 'Memuat AI Deteksi...'
                : 'AI Offline (Mode Kamera)'}
            </span>
          </div>

          {cameraError ? (
            <div className="p-5 sm:p-6 rounded-2xl bg-rose-50 border-2 border-rose-200 text-rose-950 text-sm space-y-4">
              <div className="font-extrabold text-base flex items-center gap-2 text-rose-700">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                Ujian Gagal Dilanjutkan — Kamera Wajib Aktif
              </div>
              <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
                {cameraError} Sistem pengawasan mewajibkan kamera aktif untuk verifikasi ruangan dan pengawasan selama ujian berlangsung.
              </p>

              <div className="rounded-xl bg-white border border-rose-200 p-4 space-y-2 text-xs text-slate-700">
                <div className="font-bold text-slate-900">Cara Mengatasi &amp; Rekomendasi:</div>
                <ol className="list-decimal pl-4 space-y-1.5">
                  <li>
                    <strong>Izinkan Kamera di Browser (Allow):</strong> Klik ikon <strong>Gembok / Pengaturan</strong> di sebelah alamat website (bar atas), pilih <strong>Izin / Permissions</strong> → ubah <strong>Kamera</strong> menjadi <strong>Izinkan (Allow)</strong>.
                  </li>
                  <li>
                    <strong>Jika PC/Laptop Tidak Memiliki Kamera:</strong> Anda wajib berpindah ke <strong>HP atau Laptop yang memiliki kamera</strong>.
                  </li>
                  <li>
                    <strong>Jika Akun Terkunci Saat Pindah Perangkat:</strong> Hubungi <strong>Admin / Pengawas EduA</strong> untuk melakukan <strong>Reset Sesi Login</strong> agar Anda dapat masuk kembali dari perangkat berkamera.
                  </li>
                </ol>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCameraRetry((c) => c + 1)}
                  className="px-5 py-2.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <RefreshCw className="w-4 h-4" /> Coba Aktifkan Kamera Lagi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('student_token');
                    localStorage.removeItem('student_info');
                    navigate('/student/login');
                  }}
                  className="px-4 py-2.5 rounded-full bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                >
                  Keluar &amp; Ganti Perangkat
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Live Camera Preview */}
              <div className="lg:col-span-7 space-y-3">
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video border border-slate-200">
                  <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={handleToggleCamera}
                    className="absolute top-3 right-3 bg-slate-900/80 hover:bg-slate-900 text-white px-3 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 border border-white/20 cursor-pointer"
                    title="Ganti Kamera Depan / Belakang"
                  >
                    <SwitchCamera className="w-3.5 h-3.5" />
                    <span>{facingMode === 'user' ? 'Depan' : 'Belakang'} · Balik</span>
                  </button>
                  {!isComplete && (
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-slate-900/80 backdrop-blur-xs text-white px-3.5 py-2 rounded-xl flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">
                        {SCAN_ANGLES[currentAngleIndex]?.label}
                      </span>
                      <span className="text-[11px] font-mono text-blue-300 shrink-0">
                        {currentAngleIndex}/4
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isComplete ? (
                    <button
                      type="button"
                      disabled={!cameraReady || scanningFrame}
                      onClick={handleCaptureAngle}
                      className="flex-1 py-3 px-4 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {scanningFrame ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Memindai...
                        </>
                      ) : (
                        <>
                          <Camera className="w-4 h-4" /> Ambil Foto ({currentAngleIndex + 1}/4)
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResetScan}
                      className={`px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                        hasBlockedDevice
                          ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                          : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Scan Ulang Ruangan
                    </button>
                  )}

                  {typeof navigator !== 'undefined' && navigator.mediaDevices && 'getDisplayMedia' in navigator.mediaDevices && (
                    <button
                      type="button"
                      onClick={handleEnableScreenShare}
                      className={`px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                        screenShared
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      {screenShared ? 'Share Layar Aktif ✓' : 'Share Layar (Laptop)'}
                    </button>
                  )}
                </div>
              </div>

              {/* Progress & AI Detection Results */}
              <div className="lg:col-span-5 space-y-3.5">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Hasil Panorama (4 Sisi)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {SCAN_ANGLES.map((ang, idx) => (
                    <div
                      key={ang.id}
                      className={`rounded-xl border overflow-hidden aspect-video bg-slate-50 flex items-center justify-center relative ${
                        capturedPreviews[idx] ? 'border-emerald-300' : 'border-dashed border-slate-200'
                      }`}
                    >
                      {capturedPreviews[idx] ? (
                        <img src={capturedPreviews[idx]} alt={ang.label} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[11px] text-slate-400 text-center px-2">{ang.label}</span>
                      )}
                    </div>
                  ))}
                </div>

                {angleWarning && (
                  <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{angleWarning}</span>
                  </div>
                )}

                {hasBlockedDevice && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 text-xs space-y-1.5">
                    <div className="font-extrabold flex items-center gap-1.5 text-rose-700">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      Ujian Diblokir — Perangkat Terdeteksi:
                    </div>
                    <ul className="list-disc pl-5 space-y-0.5 font-semibold">
                      {detectedAlerts.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-rose-700 pt-1">
                      Singkirkan perangkat tambahan / orang lain dari area ujian, lalu klik <strong>Scan Ulang Ruangan</strong> sampai bersih sebelum bisa memulai ujian.
                    </p>
                  </div>
                )}

                {isComplete && !hasBlockedDevice && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      {uploading
                        ? 'Mengompres & menyimpan panorama...'
                        : 'Area ujian bersih & tersimpan! Anda siap memulai ujian.'}
                    </span>
                  </div>
                )}

                {startError && (
                  <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {startError}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!panoramaDone || uploading || hasBlockedDevice || startingExam}
                  onClick={handleStartExam}
                  className="w-full py-3.5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                >
                  {startingExam ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Menyiapkan Soal Ujian...
                    </>
                  ) : hasBlockedDevice ? (
                    <span>Singkirkan Perangkat &amp; Scan Ulang</span>
                  ) : (
                    <>
                      <span>Mulai Kerjakan Ujian Sekarang</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
        )}
      </main>
    </div>
  );
};
