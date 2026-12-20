import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  Save,
  Link2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';

export const IntegrationApiPanel: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('http://localhost:5001/api/integration/exam-results');
  const [pullEndpoint, setPullEndpoint] = useState('http://localhost:5002/api/integration/results');
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [copiedField, setCopiedField] = useState<'key' | 'pull' | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await api.get('/system/integration');
      setApiKey(res.data?.apiKey || '');
      setWebhookUrl(res.data?.webhookUrl || 'http://localhost:5001/api/integration/exam-results');
      setPullEndpoint(res.data?.pullEndpoint || 'http://localhost:5002/api/integration/results');
      setUpdatedAt(res.data?.updatedAt || null);
    } catch (err: any) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Gagal memuat konfigurasi integrasi API.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleCopy = (value: string, field: 'key' | 'pull') => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleGenerateKey = async () => {
    if (
      !window.confirm(
        'Generate API Key baru?\n\nKey lama akan langsung tidak berlaku. Pastikan Anda menyalin dan menempel key baru ini ke pengaturan Integrasi di EduA Management.'
      )
    ) {
      return;
    }

    setGenerating(true);
    setStatus(null);
    try {
      const res = await api.post('/system/integration/generate-key');
      setApiKey(res.data?.apiKey || '');
      setUpdatedAt(res.data?.config?.updatedAt || new Date().toISOString());
      setShowKey(true);
      setStatus({
        type: 'success',
        message:
          res.data?.message ||
          'API Key baru berhasil dibuat! Salin dan tempel di EduA Management.',
      });
    } catch (err: any) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Gagal membuat API Key baru.',
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
      const res = await api.post('/system/integration', {
        apiKey: apiKey.trim(),
        webhookUrl: webhookUrl.trim(),
      });
      setApiKey(res.data?.config?.apiKey || apiKey);
      setWebhookUrl(res.data?.config?.webhookUrl || webhookUrl);
      setUpdatedAt(res.data?.config?.updatedAt || new Date().toISOString());
      setStatus({
        type: 'success',
        message:
          res.data?.message || 'Konfigurasi integrasi API berhasil disimpan dan langsung aktif.',
      });
    } catch (err: any) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Gagal menyimpan konfigurasi integrasi API.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-2xl font-bold text-slate-800">Integrasi API EduA Management</h3>
        <p className="text-sm text-slate-500 mt-1">
          Kelola kunci API dan alamat webhook agar hasil ujian otomatis tersinkron ke EduA Management
          tanpa perlu mengedit file <code>.env</code> atau restart server.
        </p>
      </div>

      {status && (
        <div
          className={`p-4 rounded-2xl flex items-center gap-3 border text-sm font-semibold ${
            status.type === 'success'
              ? 'bg-blue-50 border-blue-200 text-blue-900'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-blue-700 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      <div className="bg-white/75 backdrop-blur-md border border-slate-200/70 rounded-3xl p-6 space-y-5 shadow-sm">
        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-blue-700" />
            <span>Memuat konfigurasi integrasi...</span>
          </div>
        ) : (
          <>
            {/* API KEY */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#1D3587]" />
                  <span>API Key Aktif (X-API-Key)</span>
                </label>
                <button
                  type="button"
                  onClick={handleGenerateKey}
                  disabled={generating}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-[#1D3587] border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {generating ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Generate Key Baru</span>
                </button>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="edua_..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-4 pr-11 py-3 text-sm font-mono text-slate-800 focus:outline-none focus:border-[#1D3587] focus:bg-white focus:ring-4 focus:ring-blue-900/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1D3587] cursor-pointer"
                    title={showKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(apiKey, 'key')}
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                >
                  {copiedField === 'key' ? (
                    <>
                      <Check className="w-4 h-4 text-blue-700" />
                      <span>Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11.5px] text-slate-500 mt-1.5">
                Salin API Key ini dan tempelkan di menu <strong>Integrasi & Cabang</strong> pada EduA Management.
              </p>
            </div>

            {/* WEBHOOK PUSH URL */}
            <div>
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-2">
                <Link2 className="w-4 h-4 text-[#1D3587]" />
                <span>URL Webhook Push (Tujuan di EduA Management)</span>
              </label>
              <input
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="http://localhost:5001/api/integration/exam-results"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm font-mono text-slate-800 focus:outline-none focus:border-[#1D3587] focus:bg-white focus:ring-4 focus:ring-blue-900/10 transition-all"
              />
              <p className="text-[11.5px] text-slate-500 mt-1.5">
                Saat peserta menekan <strong>Submit Ujian</strong>, EduA Exam otomatis mengirim skor ke URL ini.
              </p>
            </div>

            {/* PULL ENDPOINT INFO */}
            <div className="p-4 rounded-2xl bg-[#EEF3F9]/80 border border-blue-100 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1D3587]">
                Endpoint Pull (Dipakai Tombol Sync Ulang di Management)
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs bg-white px-3 py-2 rounded-lg border border-slate-200 text-slate-700 truncate">
                  {pullEndpoint}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(pullEndpoint, 'pull')}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedField === 'pull' ? (
                    <Check className="w-3.5 h-3.5 text-blue-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedField === 'pull' ? 'Disalin' : 'Salin'}</span>
                </button>
              </div>
              {updatedAt && (
                <p className="text-[11px] text-slate-500 pt-1">
                  Terakhir diperbarui: {new Date(updatedAt).toLocaleString('id-ID')}
                </p>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-7 py-3 rounded-2xl font-bold text-sm edua-btn-primary text-white disabled:opacity-60 cursor-pointer"
              >
                {saving ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Konfigurasi API</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
};
