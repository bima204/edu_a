import React, { useEffect, useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import api, { USER_KEY } from '@/services/api';

export function AdminAccount() {
  const [namaLengkap, setNamaLengkap] = useState('');
  const [email, setEmail] = useState('');
  const [passwordLama, setPasswordLama] = useState('');
  const [passwordBaru, setPasswordBaru] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    api.get('/auth/profile').then((res) => {
      if (res.data?.success && res.data.data) {
        setNamaLengkap(res.data.data.nama_lengkap);
        setEmail(res.data.data.email);
      }
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await api.put('/auth/profile', {
        nama_lengkap: namaLengkap,
        email,
        password_lama: passwordLama || undefined,
        password_baru: passwordBaru || undefined,
      });
      if (res.data?.success) {
        localStorage.setItem(USER_KEY, JSON.stringify(res.data.data));
        setPasswordLama('');
        setPasswordBaru('');
        setFeedback({ type: 'ok', text: res.data.message || 'Profil berhasil diperbarui.' });
      }
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err.response?.data?.message || 'Gagal memperbarui akun.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Akun Admin</h1>
        <p className="text-sm text-slate-500 mt-1">
          Perbarui nama, email, atau kata sandi untuk login ke Panel Admin.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-sm font-medium border flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nama Lengkap</label>
          <input
            type="text"
            required
            value={namaLengkap}
            onChange={(e) => setNamaLengkap(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Login</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>

        <hr className="border-slate-100 my-2" />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Ganti Kata Sandi (Opsional)
        </p>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kata Sandi Lama</label>
          <input
            type="password"
            value={passwordLama}
            onChange={(e) => setPasswordLama(e.target.value)}
            placeholder="Kosongkan jika tidak mengganti password"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kata Sandi Baru</label>
          <input
            type="password"
            value={passwordBaru}
            onChange={(e) => setPasswordBaru(e.target.value)}
            placeholder="Minimal 6 karakter"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold edua-btn-primary disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Akun'}</span>
        </button>
      </div>
    </form>
  );
}

export default AdminAccount;
