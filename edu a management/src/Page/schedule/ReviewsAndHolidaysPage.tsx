import { useEffect, useState, type FormEvent } from 'react';
import { Star, CalendarOff, Plus, Trash2, CheckCircle2, AlertCircle, Sparkles, MapPin, Clock, Users } from 'lucide-react';
import { api } from '@/services/api';
import { formatDateID } from '@/lib/format';

interface Holiday {
  id: number;
  tanggal: string;
  nama_libur: string;
  jenis?: 'libur_penuh' | 'event_spesial';
  jam_acara?: string | null;
  lokasi?: string | null;
  deskripsi?: string | null;
  sumber: string;
  jumlah_peserta?: number;
}
interface Review { id: number; nama_siswa: string | null; nama_tutor: string | null; arah_ulasan: string; rating: number; komentar: string; }

export function ReviewsAndHolidaysPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [siswa, setSiswa] = useState<Array<{ id: number; nama_lengkap: string }>>([]);
  const [tutor, setTutor] = useState<Array<{ id: number; nama_lengkap: string }>>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [holForm, setHolForm] = useState({
    tanggal: '',
    nama_libur: '',
    jenis: 'libur_penuh' as 'libur_penuh' | 'event_spesial',
    jam_acara: '',
    lokasi: '',
    deskripsi: '',
    sumber: 'Lembaga',
  });
  const [revForm, setRevForm] = useState({ siswa_id: '', tutor_id: '', arah_ulasan: 'tutor_ke_siswa', rating: '5', komentar: '' });

  const notify = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async () => {
    const res = await api.get('/reviews-holidays');
    setHolidays(res.data.holidays || []);
    setReviews(res.data.reviews || []);
    setSiswa(res.data.refs?.siswa || []);
    setTutor(res.data.refs?.tutor || []);
  };

  useEffect(() => { load(); }, []);

  const addHoliday = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/holidays', holForm);
      notify('ok', res.data.message);
      setHolForm({
        tanggal: '',
        nama_libur: '',
        jenis: 'libur_penuh',
        jam_acara: '',
        lokasi: '',
        deskripsi: '',
        sumber: 'Lembaga',
      });
      load();
    } catch (err: unknown) {
      notify('err', (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Gagal menambah hari libur.');
    }
  };

  const removeHoliday = async (id: number) => {
    await api.delete(`/holidays/${id}`);
    load();
  };

  const addReview = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/reviews', revForm);
      notify('ok', res.data.message);
      setRevForm({ ...revForm, komentar: '' });
      load();
    } catch {
      notify('err', 'Gagal menyimpan ulasan.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <Star className="h-6 w-6 text-amber-500" />
          Ulasan Dua Arah & Kalender Hari Libur
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">Evaluasi timbal balik Siswa ↔ Tutor dan pengelolaan kalender hari libur.</p>
      </div>

      {toast && (
        <div className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${toast.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-edua-red-soft text-edua-red'}`}>
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.msg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Two-Way Reviews */}
        <div className="space-y-4">
          <form onSubmit={addReview} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-sm font-bold"><Star className="h-4 w-4 text-amber-500" /> Tambah Evaluasi Dua Arah</h2>
            <div className="grid grid-cols-2 gap-2">
              <select value={revForm.arah_ulasan} onChange={(e) => setRevForm({ ...revForm, arah_ulasan: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                <option value="tutor_ke_siswa">Tutor → Siswa</option>
                <option value="siswa_ke_tutor">Siswa → Tutor</option>
              </select>
              <select value={revForm.rating} onChange={(e) => setRevForm({ ...revForm, rating: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>⭐ {n} / 5</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={revForm.siswa_id} onChange={(e) => setRevForm({ ...revForm, siswa_id: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                <option value="">-- Siswa --</option>
                {siswa.map((s) => <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
              </select>
              <select value={revForm.tutor_id} onChange={(e) => setRevForm({ ...revForm, tutor_id: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                <option value="">-- Tutor --</option>
                {tutor.map((t) => <option key={t.id} value={t.id}>{t.nama_lengkap}</option>)}
              </select>
            </div>
            <textarea required rows={2} placeholder="Tulis umpan balik evaluasi..." value={revForm.komentar} onChange={(e) => setRevForm({ ...revForm, komentar: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-edua-navy py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark">
              <Plus className="h-3.5 w-3.5" /> Simpan Ulasan
            </button>
          </form>

          <div className="space-y-2.5">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 text-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between font-bold">
                  <span>{r.arah_ulasan === 'tutor_ke_siswa' ? `Tutor ${r.nama_tutor || '-'} → ${r.nama_siswa || '-'}` : `${r.nama_siswa || '-'} → Tutor ${r.nama_tutor || '-'}`}</span>
                  <span className="text-amber-500">{'★'.repeat(r.rating)}</span>
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{r.komentar}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Holidays & Special Events */}
        <div className="space-y-4">
          <form onSubmit={addHoliday} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <CalendarOff className="h-4 w-4 text-edua-red" />
              Tambah Hari Libur / Event Spesial
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setHolForm({ ...holForm, jenis: 'libur_penuh' })}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  holForm.jenis === 'libur_penuh'
                    ? 'border-edua-red bg-edua-red-soft text-edua-red'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                Libur Penuh (Tanpa Kelas)
              </button>
              <button
                type="button"
                onClick={() => setHolForm({ ...holForm, jenis: 'event_spesial' })}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  holForm.jenis === 'event_spesial'
                    ? 'border-amber-400 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Event Spesial EduA
              </button>
            </div>

            <input required type="date" value={holForm.tanggal} onChange={(e) => setHolForm({ ...holForm, tanggal: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
            <input
              required
              placeholder={holForm.jenis === 'event_spesial' ? 'Nama Event (mis. Mabar & Fun Games EduA) *' : 'Nama Hari Libur *'}
              value={holForm.nama_libur}
              onChange={(e) => setHolForm({ ...holForm, nama_libur: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />

            {holForm.jenis === 'event_spesial' && (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    placeholder="Jam Acara (mis. 09:00 - 12:00 WIB)"
                    value={holForm.jam_acara}
                    onChange={(e) => setHolForm({ ...holForm, jam_acara: e.target.value })}
                    className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    placeholder="Lokasi (mis. Aula Cabang 1)"
                    value={holForm.lokasi}
                    onChange={(e) => setHolForm({ ...holForm, lokasi: e.target.value })}
                    className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Deskripsi singkat acara (tampil di Dashboard Siswa)..."
                  value={holForm.deskripsi}
                  onChange={(e) => setHolForm({ ...holForm, deskripsi: e.target.value })}
                  className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs outline-none"
                />
              </div>
            )}

            <button className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold text-white ${
              holForm.jenis === 'event_spesial' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-edua-red hover:bg-edua-red-dark'
            }`}>
              <Plus className="h-3.5 w-3.5" />
              {holForm.jenis === 'event_spesial' ? 'Simpan Event Spesial' : 'Simpan Hari Libur'}
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {holidays.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">Belum ada hari libur atau event spesial terdaftar.</div>
              ) : (
                holidays.map((h) => {
                  const isSpecial = h.jenis === 'event_spesial';
                  return (
                    <div key={h.id} className="flex items-start justify-between gap-3 px-4 py-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-edua-navy">{formatDateID(h.tanggal)}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isSpecial ? 'bg-amber-100 text-amber-800' : 'bg-red-50 text-edua-red'
                            }`}
                          >
                            {isSpecial ? 'Event Spesial' : 'Libur Penuh'}
                          </span>
                          {isSpecial && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              <Users className="h-3 w-3" /> {h.jumlah_peserta || 0} siswa ikut
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-slate-800 dark:text-slate-100">{h.nama_libur}</div>
                        {(h.jam_acara || h.lokasi) && (
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                            {h.jam_acara && (
                              <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {h.jam_acara}</span>
                            )}
                            {h.lokasi && (
                              <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {h.lokasi}</span>
                            )}
                          </div>
                        )}
                        {h.deskripsi && <p className="text-[11px] text-slate-500">{h.deskripsi}</p>}
                      </div>
                      <button onClick={() => removeHoliday(h.id)} className="shrink-0 rounded-lg p-1 text-edua-red hover:bg-edua-red-soft">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
