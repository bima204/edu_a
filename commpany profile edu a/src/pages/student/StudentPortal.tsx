import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  LogOut,
  MapPin,
  Sparkles,
  Star,
  Upload,
  User,
  Wallet,
  X,
  ExternalLink,
} from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';

interface StudentProfile {
  id: number;
  nama_lengkap: string;
  email: string;
  telepon: string;
  jenjang: string;
  cabang: string;
  nama_ortu: string;
  report_frequency?: 'MINGGUAN' | 'PER_SEMESTER';
  billing_reminder_type?: 'AWAL_BULAN' | 'AKHIR_BULAN' | 'MANUAL';
}

interface ReportItem {
  id: number;
  tutor_id?: number | null;
  mata_pelajaran: string;
  nama_tutor: string;
  tanggal: string;
  skor: number;
  kehadiran: 'Hadir' | 'Izin' | 'Alpa';
  catatan: string;
  reviewed?: { rating: number; komentar: string } | null;
}

interface BillItem {
  id: number;
  judul_tagihan: string;
  periode: string;
  nominal: number;
  status: 'belum_bayar' | 'menunggu_verifikasi' | 'lunas';
  bukti_url: string;
  jatuh_tempo: string | null;
  dibayar_pada: string | null;
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n || 0);
}

interface ExamResultItem {
  id: number;
  nomor_induk: string;
  nama_sesi: string | null;
  skala_listening: number;
  skala_structure: number;
  skala_reading: number;
  total_skor_toefl: number;
  level_cefr: string | null;
  submitted_at: string;
}

export function StudentPortal() {
  const navigate = useNavigate();
  const { data } = useSite();
  const { umum, tema } = data.settings;

  const [activeTab, setActiveTab] = useState<'report' | 'toefl' | 'bayar' | 'profil'>('report');
  const [portalSource, setPortalSource] = useState<'management' | 'local'>('local');
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [summary, setSummary] = useState({
    totalPertemuan: 0,
    hadirCount: 0,
    rataSkor: 0,
    tagihanBelumLunas: 0,
  });
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [bills, setBills] = useState<BillItem[]>([]);
  const [examResults, setExamResults] = useState<ExamResultItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Payment modal
  const [payBill, setPayBill] = useState<BillItem | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [sandboxMethod, setSandboxMethod] = useState<'transfer_manual' | 'qris_dinamis' | 'virtual_account'>('transfer_manual');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Profile edit
  const [editProfile, setEditProfile] = useState({
    nama_lengkap: '',
    telepon: '',
    jenjang: 'SMA / SMK',
    cabang: '',
    nama_ortu: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [studentMeta, setStudentMeta] = useState<{
    nis?: string;
    kode_akses_wali?: string;
    status?: string;
    hasCustomPassword?: boolean;
  }>({});
  const [myReviews, setMyReviews] = useState<Array<{ id: number; sesi_id: number | null; rating: number; komentar: string }>>([]);
  const [reviewTarget, setReviewTarget] = useState<number | 'general' | null>(null);
  const [reviewTutorId, setReviewTutorId] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [upcomingHolidays, setUpcomingHolidays] = useState<
    Array<{
      id: number;
      tanggal: string;
      nama_libur: string;
      jenis: 'libur_penuh' | 'event_spesial';
      jam_acara?: string | null;
      lokasi?: string | null;
      deskripsi?: string | null;
      jumlah_peserta: number;
      sudah_ikut: boolean;
    }>
  >([]);
  const [togglingHolidayId, setTogglingHolidayId] = useState<number | null>(null);

  async function loadPortal() {
    try {
      const storedRaw = localStorage.getItem(USER_KEY);
      const storedUser = storedRaw ? JSON.parse(storedRaw) : null;

      if (storedUser?.source === 'management' || storedUser?.nis) {
        setPortalSource('management');
        const res = await api.get('/management/portal/student');
        if (res.data?.success && res.data.siswa) {
          const s = res.data.siswa;
          const sesiList = res.data.sesi || [];
          const tagihanList = res.data.tagihan || [];
          const toeflList: ExamResultItem[] = res.data.examResults || [];
          const reviewRows: Array<{ id: number; sesi_id: number | null; rating: number; komentar: string }> = res.data.myReviews || [];
          const reviewMap = new Map<number, { rating: number; komentar: string }>();
          reviewRows.forEach((rv) => {
            if (rv.sesi_id) reviewMap.set(Number(rv.sesi_id), { rating: rv.rating, komentar: rv.komentar });
          });

          const mappedReports: ReportItem[] = sesiList.map((item: any) => ({
            id: item.id,
            tutor_id: item.tutor_id ?? null,
            mata_pelajaran: item.nama_mapel,
            nama_tutor: item.nama_tutor,
            tanggal: item.waktu_mulai,
            skor: item.status === 'selesai' ? 100 : 0,
            kehadiran: item.status === 'selesai' ? 'Hadir' : item.status,
            catatan: item.catatan || 'Tidak ada catatan tambahan.',
            reviewed: reviewMap.get(Number(item.id)) || null,
          }));
          setMyReviews(reviewRows);

          const mappedBills: BillItem[] = tagihanList.map((t: any) => ({
            id: t.id,
            judul_tagihan: t.nomor_tagihan,
            periode: t.jatuh_tempo ? `Jatuh tempo ${new Date(t.jatuh_tempo).toLocaleDateString('id-ID')}` : 'Tagihan EduA',
            nominal: Math.max(0, Number(t.total_tagihan || 0) - Number(t.total_dibayar || 0)) || Number(t.total_tagihan || 0),
            status: t.status === 'lunas' ? 'lunas' : 'belum_bayar',
            bukti_url: null,
            jatuh_tempo: t.jatuh_tempo || '',
            dibayar_pada: null,
          }));

          const totalPertemuan = mappedReports.length;
          const hadirCount = sesiList.filter((i: any) => i.status === 'selesai').length;
          const latestToefl = toeflList[0]?.total_skor_toefl || 0;

          setProfile({
            id: s.id,
            nama_lengkap: s.nama_lengkap,
            email: s.email || '-',
            telepon: s.telepon || '',
            jenjang: s.jenjang_kelas || 'Umum',
            cabang: s.cabang_nama || 'Pusat',
            nama_ortu: s.telepon_wali || '',
            report_frequency: s.report_frequency || 'MINGGUAN',
            billing_reminder_type: s.billing_reminder_type || 'AWAL_BULAN',
          });
          setSummary({
            totalPertemuan,
            hadirCount,
            rataSkor: latestToefl,
            tagihanBelumLunas: mappedBills.filter((b) => b.status === 'belum_bayar').length,
          });
          setReports(mappedReports);
          setBills(mappedBills);
          setExamResults(toeflList);
          setUpcomingHolidays(Array.isArray(res.data.upcomingHolidays) ? res.data.upcomingHolidays : []);
          setStudentMeta({
            nis: s.nis,
            kode_akses_wali: s.kode_akses_wali,
            status: s.status,
            hasCustomPassword: Boolean(s.has_custom_password),
          });
          if (s.status !== 'aktif' && mappedBills.some((b) => b.status === 'belum_bayar')) {
            setActiveTab('bayar');
          }
          setEditProfile({
            nama_lengkap: s.nama_lengkap || '',
            telepon: s.telepon || '',
            jenjang: s.jenjang_kelas || 'SMA / SMK',
            cabang: s.cabang_nama || '',
            nama_ortu: s.telepon_wali || '',
          });
        }
        return;
      }

      const res = await api.get('/student/portal');
      if (res.data?.success && res.data.data) {
        const d = res.data.data;
        setProfile(d.profile);
        setSummary(d.summary);
        setReports(d.reports || []);
        setBills(d.bills || []);
        setEditProfile({
          nama_lengkap: d.profile.nama_lengkap || '',
          telepon: d.profile.telepon || '',
          jenjang: d.profile.jenjang || 'SMA / SMK',
          cabang: d.profile.cabang || '',
          nama_ortu: d.profile.nama_ortu || '',
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPortal();
  }, []);

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    navigate('/login', { replace: true });
  }

  async function handleSandboxPay() {
    if (!payBill) return;
    if ((sandboxMethod === 'transfer_manual' || sandboxMethod === 'qris_dinamis') && !proofFile) {
      setFeedback('Silakan upload foto/screenshot bukti pembayaran terlebih dahulu.');
      return;
    }
    setPaying(true);
    try {
      const fd = new FormData();
      if (portalSource !== 'management') {
        fd.append('billId', String(payBill.id));
      }
      fd.append('nama_pembayar', profile?.nama_lengkap || 'Siswa EduA');
      if (profile?.email && profile.email !== '-') fd.append('email', profile.email);
      if (profile?.telepon) fd.append('telepon', profile.telepon);
      fd.append('nama_paket', `${payBill.judul_tagihan} (${payBill.periode})`);
      fd.append('nominal', String(payBill.nominal));
      fd.append('metode_pembayaran', sandboxMethod);
      fd.append('simulateStatus', 'paid');
      if (proofFile) {
        fd.append('image', proofFile);
      }

      const res = await api.post('/payments/sandbox/checkout', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        setFeedback(res.data.message);
        setPayBill(null);
        setProofFile(null);
        setProofPreview(null);
        await loadPortal();
      }
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Pembayaran gagal diproses.');
    } finally {
      setPaying(false);
    }
  }

  async function handleChangePortalPassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) {
      setFeedback('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await api.put('/management/portal/student/password', {
        new_password: newPassword,
      });
      setFeedback(res.data?.message || 'Kata sandi berhasil diperbarui.');
      setNewPassword('');
      setConfirmPassword('');
      setStudentMeta((prev) => ({ ...prev, hasCustomPassword: true }));
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleSubmitPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!payBill || !proofFile) return;
    setPaying(true);
    try {
      const fd = new FormData();
      fd.append('image', proofFile);
      const res = await api.post(`/student/bills/${payBill.id}/pay`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        setFeedback(res.data.message);
        setPayBill(null);
        setProofFile(null);
        setProofPreview(null);
        await loadPortal();
      }
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Gagal mengirim bukti pembayaran.');
    } finally {
      setPaying(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const endpoint =
        portalSource === 'management' ? '/management/portal/student/profile' : '/student/profile';
      const res = await api.put(endpoint, editProfile);
      if (res.data?.success) {
        setFeedback(res.data?.message || 'Profil siswa berhasil diperbarui.');
        await loadPortal();
      }
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Gagal memperbarui profil.');
    } finally {
      setSavingProfile(false);
    }
  }

  const STATUS_BADGE = {
    belum_bayar: { label: 'Belum Bayar', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    menunggu_verifikasi: {
      label: 'Menunggu Verifikasi',
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    lunas: { label: 'Lunas', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/">
              <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
            </Link>
            <span
              className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: tema.primaryDark }}
            >
              Portal Siswa
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-xs font-semibold text-slate-700 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Welcome Banner */}
        <div
          className="rounded-3xl p-6 sm:p-8 text-white edua-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            background: `linear-gradient(120deg, ${tema.primaryDark} 0%, ${tema.btnEnd} 80%, ${tema.accentColor} 145%)`,
          }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold">
                {profile?.jenjang || 'Siswa EduA'} · {profile?.cabang || 'Pusat'}
              </span>
              {portalSource === 'management' && (
                <span
                  className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-bold ${
                    studentMeta.status === 'aktif'
                      ? 'bg-emerald-400/25 text-emerald-100 border border-emerald-300/40'
                      : 'bg-amber-400/25 text-amber-100 border border-amber-300/40'
                  }`}
                >
                  {studentMeta.status === 'aktif'
                    ? 'Status: Siswa Aktif'
                    : 'Status: Pendaftar (Menunggu Pembayaran)'}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Halo, {profile?.nama_lengkap || 'Siswa'}!
            </h1>
            <p className="text-white/85 text-sm mt-1">
              {portalSource === 'management' && studentMeta.status !== 'aktif'
                ? 'Selesaikan pembayaran tagihan Anda untuk mengaktifkan status Siswa Aktif dan membuka jadwal, tutor, serta modul belajar.'
                : 'Pantau perkembangan belajar, jadwal tutor, dan status pembayaran bimbelmu di sini.'}
            </p>
          </div>
        </div>

        {portalSource === 'management' && !studentMeta.hasCustomPassword && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <strong>Pengumuman Keamanan Akun:</strong> Anda masih memakai kata sandi awal (
              <strong className="font-mono">12345</strong>). Demi keamanan, segera ganti kata sandi Anda di menu{' '}
              <strong>Profil Saya</strong>.
            </div>
            {activeTab !== 'profil' && (
              <button
                type="button"
                onClick={() => setActiveTab('profil')}
                className="px-4 py-2 rounded-full bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 shrink-0"
              >
                Ganti Sandi Sekarang →
              </button>
            )}
          </div>
        )}

        {portalSource === 'management' && studentMeta.status !== 'aktif' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <strong>Akun Anda berstatus Pendaftar.</strong> Jadwal kelas, tutor, dan modul belajar akan terbuka otomatis setelah tagihan pendaftaran Anda lunas.
            </div>
            {activeTab !== 'bayar' && (
              <button
                type="button"
                onClick={() => setActiveTab('bayar')}
                className="px-4 py-2 rounded-full bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 shrink-0"
              >
                Lihat &amp; Bayar Tagihan →
              </button>
            )}
          </div>
        )}

        {portalSource === 'management' && upcomingHolidays.length > 0 && (
          <div className="space-y-2.5">
            {upcomingHolidays.map((hol) => {
              const isSpecial = hol.jenis === 'event_spesial';
              const dateLabel = new Date(hol.tanggal).toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              });
              return isSpecial ? (
                <div
                  key={hol.id}
                  className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50/70 to-yellow-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-bold">
                        <Sparkles className="w-3 h-3" /> Event Spesial Liburan
                      </span>
                      <span className="text-xs font-semibold text-amber-900">{dateLabel}</span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">{hol.nama_libur}</h3>
                    {(hol.jam_acara || hol.lokasi) && (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        {hol.jam_acara && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-amber-600" /> {hol.jam_acara}
                          </span>
                        )}
                        {hol.lokasi && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-amber-600" /> {hol.lokasi}
                          </span>
                        )}
                      </div>
                    )}
                    {hol.deskripsi && <p className="text-xs text-slate-600 pt-0.5">{hol.deskripsi}</p>}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold text-slate-500">
                      {hol.jumlah_peserta} siswa ikut
                    </span>
                    {studentMeta.status === 'aktif' && (
                      <button
                        type="button"
                        disabled={togglingHolidayId === hol.id}
                        onClick={async () => {
                          setTogglingHolidayId(hol.id);
                          try {
                            const res = await api.post(`/management/portal/student/holidays/${hol.id}/rsvp`);
                            setFeedback(res.data?.message || 'Status keikutsertaan diperbarui.');
                            await loadPortal();
                          } catch (err: any) {
                            setFeedback(err.response?.data?.message || 'Gagal memproses konfirmasi event.');
                          } finally {
                            setTogglingHolidayId(null);
                          }
                        }}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-colors disabled:opacity-60 ${
                          hol.sudah_ikut
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        {togglingHolidayId === hol.id
                          ? 'Menyimpan...'
                          : hol.sudah_ikut
                          ? 'Sudah Terdaftar ✓'
                          : 'Saya Ikut! 🎉'}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  key={hol.id}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs sm:text-sm text-slate-700 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>
                      <strong>Info Libur ({dateLabel}):</strong> {hol.nama_libur} —{' '}
                      <span className="text-slate-500">Kelas reguler diliburkan.</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {feedback && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
            <button type="button" onClick={() => setFeedback(null)} className="text-emerald-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <BookOpen className="w-5 h-5 text-blue-700 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">{summary.totalPertemuan}</div>
            <div className="text-xs text-slate-500 font-medium">Total Pertemuan</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <Award className="w-5 h-5 text-emerald-600 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">{summary.rataSkor}</div>
            <div className="text-xs text-slate-500 font-medium">
              {portalSource === 'management' ? 'Skor TOEFL Terbaru' : 'Rata-rata Skor'}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <CheckCircle2 className="w-5 h-5 text-indigo-600 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">
              {summary.hadirCount} / {summary.totalPertemuan}
            </div>
            <div className="text-xs text-slate-500 font-medium">Kehadiran</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <Wallet className="w-5 h-5 text-rose-600 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">{summary.tagihanBelumLunas}</div>
            <div className="text-xs text-slate-500 font-medium">Tagihan Aktif</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 w-fit">
          {[
            { id: 'report', label: 'Perkembangan & Report', icon: BookOpen },
            ...(portalSource === 'management'
              ? [{ id: 'toefl', label: `Skor TOEFL (${examResults.length})`, icon: Award }]
              : []),
            { id: 'bayar', label: 'Tagihan & Pembayaran', icon: CreditCard },
            { id: 'profil', label: 'Profil Saya', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  active ? 'text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
                style={active ? { backgroundColor: tema.primaryDark } : undefined}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-slate-400">
            Memuat data portal...
          </div>
        ) : activeTab === 'report' ? (
          portalSource === 'management' && studentMeta.status !== 'aktif' ? (
            <div className="bg-white rounded-3xl border border-dashed border-amber-300 p-10 text-center space-y-3">
              <div className="text-base font-extrabold text-slate-900">
                Jadwal, Tutor &amp; Modul Belum Terbuka
              </div>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                Akun Anda saat ini berstatus <strong>Pendaftar</strong>. Silakan lunasi tagihan di tab{' '}
                <strong>Tagihan &amp; Pembayaran</strong> untuk mengaktifkan akun menjadi <strong>Siswa Aktif</strong>.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('bayar')}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: tema.primaryDark }}
              >
                Buka Tagihan &amp; Pembayaran
              </button>
            </div>
          ) : (
          <div className="space-y-4">
            {portalSource === 'management' && studentMeta.status === 'aktif' && myReviews.length === 0 && (
              <div className="bg-gradient-to-r from-amber-50 to-orange-50/70 border border-amber-200/80 rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                      Bagikan Pengalaman Belajarmu (Opsional)
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Beri bintang &amp; ulasan singkat untuk membantu kami menjaga kualitas tutor. Tidak wajib kok!
                    </p>
                  </div>
                  {reviewTarget !== 'general' && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTarget('general');
                        setReviewTutorId(null);
                        setReviewRating(5);
                        setReviewComment('');
                      }}
                      className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shrink-0 self-start sm:self-auto"
                    >
                      Beri Bintang ★
                    </button>
                  )}
                </div>
                {reviewTarget === 'general' && (
                  <div className="pt-2 border-t border-amber-200/60 space-y-3">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 transition-transform hover:scale-110"
                          title={`${star} Bintang`}
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= reviewRating ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs font-bold text-slate-700 ml-2">{reviewRating}/5 Bintang</span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Komentar singkat (opsional)..."
                        className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-amber-300"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={submittingReview}
                          onClick={async () => {
                            setSubmittingReview(true);
                            try {
                              const res = await api.post('/management/portal/student/reviews', {
                                rating: reviewRating,
                                komentar: reviewComment,
                              });
                              setFeedback(res.data?.message || 'Terima kasih atas ulasan Anda!');
                              setReviewTarget(null);
                              setReviewComment('');
                              await loadPortal();
                            } catch (err: any) {
                              setFeedback(err.response?.data?.message || 'Gagal mengirim ulasan.');
                            } finally {
                              setSubmittingReview(false);
                            }
                          }}
                          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-60"
                        >
                          {submittingReview ? 'Mengirim...' : 'Kirim Ulasan'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewTarget(null)}
                          className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-600"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-2.5 text-xs">
              <span className="font-semibold text-slate-600">
                Preferensi Laporan Orang Tua:{' '}
                <strong className="text-slate-900">
                  {profile?.report_frequency === 'PER_SEMESTER' ? 'Per Semester' : 'Mingguan'}
                </strong>
              </span>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                {profile?.billing_reminder_type === 'AKHIR_BULAN'
                  ? 'Tagihan: Akhir Bulan'
                  : profile?.billing_reminder_type === 'MANUAL'
                  ? 'Tagihan: Manual'
                  : 'Tagihan: Awal Bulan'}
              </span>
            </div>
            {reports.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center text-sm text-slate-500">
                Belum ada laporan belajar. Report akan muncul setelah sesi belajar dimulai.
              </div>
            ) : (
              reports.map((r) => (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {r.mata_pelajaran}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            r.kehadiran === 'Hadir'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {r.kehadiran}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-3 flex-wrap">
                        <span>Tutor: {r.nama_tutor}</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(r.tanggal).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase">Skor</div>
                      <div
                        className="text-2xl font-extrabold"
                        style={{ color: tema.primaryDark }}
                      >
                        {r.skor}
                        <span className="text-xs text-slate-400 font-medium">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(0, r.skor))}%`,
                        background: `linear-gradient(90deg, ${tema.primaryDark}, ${tema.btnEnd})`,
                      }}
                    />
                  </div>

                  {r.catatan && (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700">
                      <span className="text-xs font-bold text-slate-500 block mb-0.5">
                        Catatan Tutor:
                      </span>
                      {r.catatan}
                    </div>
                  )}

                  {portalSource === 'management' && studentMeta.status === 'aktif' && r.kehadiran === 'Hadir' && (
                    <div className="pt-2 border-t border-slate-100">
                      {r.reviewed ? (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                            Ulasan Anda: {r.reviewed.rating}/5
                          </span>
                          <span className="italic text-slate-500">"{r.reviewed.komentar}"</span>
                        </div>
                      ) : reviewTarget === r.id ? (
                        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800">
                              Beri Bintang untuk Sesi Ini (Opsional)
                            </span>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setReviewRating(star)}
                                  className="p-0.5 transition-transform hover:scale-110"
                                >
                                  <Star
                                    className={`w-5 h-5 ${
                                      star <= reviewRating ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={reviewComment}
                              onChange={(e) => setReviewComment(e.target.value)}
                              placeholder="Tulis komentar singkat (opsional)..."
                              className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-xs outline-none focus:ring-2 focus:ring-amber-300"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={submittingReview}
                                onClick={async () => {
                                  setSubmittingReview(true);
                                  try {
                                    const res = await api.post('/management/portal/student/reviews', {
                                      sesi_id: r.id,
                                      tutor_id: reviewTutorId,
                                      rating: reviewRating,
                                      komentar: reviewComment,
                                    });
                                    setFeedback(res.data?.message || 'Terima kasih atas ulasan Anda!');
                                    setReviewTarget(null);
                                    setReviewComment('');
                                    await loadPortal();
                                  } catch (err: any) {
                                    setFeedback(err.response?.data?.message || 'Gagal mengirim ulasan.');
                                  } finally {
                                    setSubmittingReview(false);
                                  }
                                }}
                                className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold disabled:opacity-60"
                              >
                                {submittingReview ? 'Menyimpan...' : 'Kirim'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setReviewTarget(null)}
                                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600"
                              >
                                Tutup
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewTarget(r.id);
                            setReviewTutorId(r.tutor_id ?? null);
                            setReviewRating(5);
                            setReviewComment('');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 px-3 py-1.5 rounded-full transition-colors"
                        >
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                          Beri Bintang &amp; Ulasan (Opsional)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
          )
        ) : activeTab === 'toefl' ? (
          <div className="space-y-4">
            {examResults.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center text-sm text-slate-500">
                Belum ada hasil ujian TOEFL ITP yang tersinkron dari EduA Exam.
              </div>
            ) : (
              examResults.map((ex) => (
                <div
                  key={ex.id}
                  className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-extrabold text-slate-900">
                        {ex.nama_sesi || 'TOEFL ITP Prediction'}
                      </h3>
                      {ex.level_cefr && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          CEFR {ex.level_cefr}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 flex flex-wrap gap-3">
                      <span>Listening: <strong>{ex.skala_listening}</strong></span>
                      <span>Structure: <strong>{ex.skala_structure}</strong></span>
                      <span>Reading: <strong>{ex.skala_reading}</strong></span>
                      <span>
                        Tanggal:{' '}
                        {new Date(ex.submitted_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] font-semibold text-slate-400 uppercase">Total Skor</div>
                    <div className="text-3xl font-extrabold" style={{ color: tema.primaryDark }}>
                      {ex.total_skor_toefl}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : activeTab === 'bayar' ? (
          <div className="space-y-4">
            {bills.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center text-sm text-slate-500">
                Belum ada tagihan pembayaran.
              </div>
            ) : (
              bills.map((b) => {
                const badge = STATUS_BADGE[b.status] || STATUS_BADGE.belum_bayar;
                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {b.judul_tagihan}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-3 flex-wrap">
                        <span>Periode: {b.periode}</span>
                        {b.jatuh_tempo && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Jatuh tempo:{' '}
                            {new Date(b.jatuh_tempo).toLocaleDateString('id-ID')}
                          </span>
                        )}
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 mt-2">
                        {formatRupiah(b.nominal)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {b.bukti_url && (
                        <a
                          href={b.bukti_url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                        >
                          Lihat Bukti
                        </a>
                      )}
                      {b.status === 'belum_bayar' && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayBill(b);
                            setProofFile(null);
                            setProofPreview(null);
                          }}
                          className="px-5 py-2.5 rounded-full text-sm font-bold edua-btn-primary"
                        >
                          Bayar Sekarang
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900">Profil Siswa</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
              <input
                type="text"
                required
                value={editProfile.nama_lengkap}
                onChange={(e) => setEditProfile({ ...editProfile, nama_lengkap: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jenjang</label>
                <select
                  value={editProfile.jenjang}
                  onChange={(e) => setEditProfile({ ...editProfile, jenjang: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                >
                  {['SD / MI', 'SMP / MTs', 'SMA / SMK', 'Mahasiswa', 'Umum & Pegawai'].map((j) => (
                    <option key={j} value={j}>{j}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cabang</label>
                <input
                  type="text"
                  value={editProfile.cabang}
                  onChange={(e) => setEditProfile({ ...editProfile, cabang: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
                <input
                  type="text"
                  value={editProfile.telepon}
                  onChange={(e) => setEditProfile({ ...editProfile, telepon: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Orang Tua</label>
                <input
                  type="text"
                  value={editProfile.nama_ortu}
                  onChange={(e) => setEditProfile({ ...editProfile, nama_ortu: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 rounded-full text-sm font-semibold edua-btn-primary disabled:opacity-60"
            >
              {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </form>

          {portalSource === 'management' && (
            <form
              onSubmit={handleChangePortalPassword}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4"
            >
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Keamanan &amp; Kata Sandi</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Selain Kode Akses Wali, Anda bisa membuat kata sandi sendiri untuk login memakai Email / NIS.
                </p>
              </div>

              {(studentMeta.nis || studentMeta.kode_akses_wali) && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div>
                    Username Login: <strong className="font-mono text-slate-900">{profile?.email && profile.email !== '-' ? profile.email : studentMeta.nis}</strong>{' '}
                    <span className="text-slate-400">(NIS: {studentMeta.nis || '-'})</span>
                  </div>
                  {!studentMeta.hasCustomPassword && (
                    <div>
                      Kata Sandi Awal:{' '}
                      <strong className="font-mono text-rose-600">{studentMeta.kode_akses_wali || '12345'}</strong>{' '}
                      <span className="text-rose-600 font-semibold">(Harap segera diganti!)</span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kata Sandi Baru (min. 6 karakter)
                </label>
                <div className="relative">
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Masukkan kata sandi baru"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    aria-label="Lihat kata sandi baru"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ulangi Kata Sandi Baru
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ketik ulang kata sandi baru"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    aria-label="Lihat konfirmasi kata sandi"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="px-6 py-2.5 rounded-full text-xs font-bold text-white shadow-sm disabled:opacity-60"
                style={{ backgroundColor: tema.primaryDark }}
              >
                {savingPassword ? 'Menyimpan...' : 'Simpan Kata Sandi'}
              </button>
            </form>
          )}
          </div>
        )}
      </main>

      {/* Modal Upload Bukti Bayar */}
      {payBill && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900">Pembayaran Bimbel</h3>
              <button type="button" onClick={() => setPayBill(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Pilihan Metode Pembayaran: Transfer Bank Manual / QRIS / Virtual Account */}
            <div className="space-y-3 mb-4">
              <div className="text-xs font-extrabold text-slate-800">Pilih Metode Pembayaran:</div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSandboxMethod('transfer_manual')}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                    sandboxMethod === 'transfer_manual'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Transfer Bank
                </button>
                <button
                  type="button"
                  onClick={() => setSandboxMethod('qris_dinamis')}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                    sandboxMethod === 'qris_dinamis'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  QRIS
                </button>
                <button
                  type="button"
                  onClick={() => setSandboxMethod('virtual_account')}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                    sandboxMethod === 'virtual_account'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Virtual Account
                </button>
              </div>

              {sandboxMethod === 'transfer_manual' && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                  <div className="font-bold text-slate-900">Rekening Transfer Bank Manual:</div>
                  <div>Bank: <strong>BCA 1234-5678-90</strong> a.n. <strong>EduA Indonesia</strong></div>
                  <div className="text-[11px] text-slate-500">Upload bukti transfer di bawah agar tercatat di EduA Management.</div>
                </div>
              )}

              {sandboxMethod === 'qris_dinamis' && (
                <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 space-y-1">
                  <div className="font-bold">Pembayaran QRIS EduA Indonesia:</div>
                  <div className="font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-blue-100">
                    QRIS-ID: EDUA-QRIS-{payBill.id} • Nominal: {formatRupiah(payBill.nominal)}
                  </div>
                  <div className="text-[11px] text-blue-700">Scan QRIS lalu upload screenshot bukti pembayaran di bawah.</div>
                </div>
              )}

              {sandboxMethod === 'virtual_account' && (
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <div className="font-bold">Nomor Virtual Account (Otomatis):</div>
                  <div className="font-mono text-sm font-extrabold">
                    8801-{String(payBill.id).padStart(4, '0')}-2026
                  </div>
                  <div className="text-[11px] text-emerald-700">Terverifikasi otomatis ke EduA Management tanpa perlu upload bukti.</div>
                </div>
              )}

              {(sandboxMethod === 'transfer_manual' || sandboxMethod === 'qris_dinamis') && (
                <label className="block border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-4 text-center cursor-pointer bg-slate-50">
                  {proofPreview ? (
                    <img src={proofPreview} alt="Bukti Pembayaran" className="max-h-36 mx-auto rounded-xl object-contain" />
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-6 h-6 text-blue-700 mx-auto" />
                      <div className="text-xs font-bold text-slate-700">
                        Upload Bukti {sandboxMethod === 'qris_dinamis' ? 'QRIS' : 'Transfer Bank'} *
                      </div>
                      <div className="text-[11px] text-slate-400">JPG / PNG maks 5 MB</div>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setProofFile(f);
                        setProofPreview(URL.createObjectURL(f));
                      }
                    }}
                    className="hidden"
                  />
                </label>
              )}

              <button
                type="button"
                disabled={paying}
                onClick={handleSandboxPay}
                className="w-full py-3 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-60 transition"
              >
                {paying
                  ? 'Memproses...'
                  : sandboxMethod === 'virtual_account'
                    ? `Bayar via Virtual Account (${formatRupiah(payBill.nominal)})`
                    : `Kirim Bukti & Bayar (${formatRupiah(payBill.nominal)})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentPortal;
