import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Save,
  CheckCircle2,
  Eye,
  RotateCcw,
  FileCode2,
  Sparkles,
  Monitor,
  Tablet,
  Smartphone,
  AlertTriangle,
  Power,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import api from '@/services/api';
import { useSite, DEFAULT_KODE_LANDING, SITE_PUBLISHED_KEY } from '@/services/siteContext';
import type { KodeLandingSettings } from '@/types/site';
import { buildLandingDocument, buildStarterTemplate } from '@/utils/landingCode';

type EditorFile = 'html' | 'css' | 'js';
type DeviceMode = 'desktop' | 'tablet' | 'mobile';

const DEVICE_WIDTH: Record<DeviceMode, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '390px',
};

const FILE_META: Record<EditorFile, { label: string; placeholder: string }> = {
  html: { label: 'HTML', placeholder: '<!-- Tulis struktur HTML landing page di sini -->' },
  css: { label: 'CSS', placeholder: '/* Tulis gaya CSS landing page di sini */' },
  js: { label: 'JS', placeholder: '// Tulis JavaScript landing page di sini' },
};

function normalizeKode(value?: Partial<KodeLandingSettings> | null): KodeLandingSettings {
  return {
    aktif: Boolean(value?.aktif),
    html: String(value?.html ?? ''),
    css: String(value?.css ?? ''),
    js: String(value?.js ?? ''),
  };
}

export function LandingCodeEditor() {
  const { data, refreshSite } = useSite();
  const [kode, setKode] = useState<KodeLandingSettings>(DEFAULT_KODE_LANDING);
  const [savedKode, setSavedKode] = useState<KodeLandingSettings>(DEFAULT_KODE_LANDING);
  const [activeFile, setActiveFile] = useState<EditorFile>('html');
  const [previewDoc, setPreviewDoc] = useState('');
  const [device, setDevice] = useState<DeviceMode>('desktop');
  const [livePreview, setLivePreview] = useState(true);
  const [loadingKode, setLoadingKode] = useState(true);
  const [savingKode, setSavingKode] = useState(false);
  const [kodeFeedback, setKodeFeedback] = useState<{
    type: 'ok' | 'err' | 'info';
    text: string;
  } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const buildDoc = useCallback(
    (draft: KodeLandingSettings) =>
      buildLandingDocument(
        { html: draft.html, css: draft.css, js: draft.js },
        {
          baseHref: `${window.location.origin}/`,
          title: `${data.settings.umum.namaBrand} — ${data.settings.umum.tagline}`,
        },
      ),
    [data.settings.umum.namaBrand, data.settings.umum.tagline],
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api.get('/admin/settings');
        const remote = normalizeKode(res.data?.data?.kode_landing);
        if (!alive) return;
        setKode(remote);
        setSavedKode(remote);
        setPreviewDoc(buildDoc(remote));
      } catch (err) {
        console.error('load kode landing error:', err);
        if (!alive) return;
        const fallback = normalizeKode(data.settings.kode_landing);
        setKode(fallback);
        setSavedKode(fallback);
        setPreviewDoc(buildDoc(fallback));
      } finally {
        if (alive) setLoadingKode(false);
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dirty = useMemo(
    () => JSON.stringify(kode) !== JSON.stringify(savedKode),
    [kode, savedKode],
  );

  useEffect(() => {
    if (!livePreview || loadingKode) return;
    const timer = window.setTimeout(() => setPreviewDoc(buildDoc(kode)), 500);
    return () => window.clearTimeout(timer);
  }, [kode, livePreview, loadingKode, buildDoc]);

  function updateKode(field: keyof KodeLandingSettings, value: string | boolean) {
    setKode((prev) => ({ ...prev, [field]: value }));
    setKodeFeedback(null);
  }

  function handlePreviewNow() {
    setPreviewDoc(buildDoc(kode));
    setKodeFeedback({ type: 'info', text: 'Preview draft diperbarui (belum disimpan).' });
  }

  async function handleSaveKode() {
    if (kode.aktif && !kode.html.trim()) {
      setKodeFeedback({
        type: 'err',
        text: 'HTML masih kosong. Isi kode HTML terlebih dahulu atau matikan mode kode kustom.',
      });
      return;
    }
    setSavingKode(true);
    setKodeFeedback(null);
    try {
      const res = await api.put('/admin/settings/kode_landing', kode);
      if (res.data?.success) {
        setSavedKode(kode);
        setPreviewDoc(buildDoc(kode));
        await refreshSite();
        try {
          localStorage.setItem(SITE_PUBLISHED_KEY, String(Date.now()));
        } catch {
          /* ignore */
        }
        setKodeFeedback({
          type: 'ok',
          text: kode.aktif
            ? 'Kode landing page berhasil disimpan dan langsung diterapkan ke website.'
            : 'Kode landing page disimpan. Mode kode kustom nonaktif, website memakai tampilan visual CMS.',
        });
      }
    } catch (err: any) {
      setKodeFeedback({
        type: 'err',
        text: err.response?.data?.message || 'Gagal menyimpan kode landing page.',
      });
    } finally {
      setSavingKode(false);
    }
  }

  function handleResetKode() {
    setKode(savedKode);
    setPreviewDoc(buildDoc(savedKode));
    setKodeFeedback({ type: 'info', text: 'Perubahan draft dibatalkan (kode kembali ke versi tersimpan).' });
  }

  function handleLoadStarter() {
    const starter = buildStarterTemplate(data);
    const next = { aktif: true, html: starter.html, css: starter.css, js: starter.js };
    setKode(next);
    setActiveFile('html');
    setPreviewDoc(buildDoc(next));
    setKodeFeedback({
      type: 'info',
      text: 'Template landing page dari konten CMS dimuat ke editor. Cek preview, edit bebas, lalu klik Simpan & Terapkan.',
    });
  }

  function handleEditorKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleSaveKode();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const before = kode[activeFile].slice(0, start);
      const after = kode[activeFile].slice(end);
      updateKode(activeFile, `${before}  ${after}`);
      window.requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  }

  if (loadingKode) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
        Memuat kode landing page...
      </div>
    );
  }

  const currentLineCount = (kode[activeFile] || '').split('\n').length;
  const currentCharCount = (kode[activeFile] || '').length;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => updateKode('aktif', !kode.aktif)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
            kode.aktif
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-slate-50 text-slate-600 border-slate-200'
          }`}
        >
          <Power className="w-4 h-4" />
          {kode.aktif ? 'Mode Kode Kustom: AKTIF' : 'Mode Kode Kustom: NONAKTIF'}
        </button>

        <button
          type="button"
          onClick={handleLoadStarter}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          Muat Template dari Konten CMS
        </button>

        <div className="flex-1" />

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Lihat Website
        </a>

        <button
          type="button"
          onClick={handleResetKode}
          disabled={!dirty}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Draft
        </button>

        <button
          type="button"
          data-cms-publish="kode"
          onClick={handleSaveKode}
          disabled={savingKode || !dirty}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold edua-btn-primary disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {savingKode ? 'Menyimpan...' : 'Simpan & Terapkan'}
        </button>
      </div>

      {kodeFeedback && (
        <div
          className={`p-3.5 rounded-xl text-sm font-medium border flex items-center gap-2 ${
            kodeFeedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : kodeFeedback.type === 'err'
              ? 'bg-red-50 text-red-700 border-red-200'
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }`}
        >
          {kodeFeedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          {kodeFeedback.type === 'err' && <AlertTriangle className="w-4 h-4 shrink-0" />}
          {kodeFeedback.type === 'info' && <RefreshCw className="w-4 h-4 shrink-0" />}
          <span>{kodeFeedback.text}</span>
        </div>
      )}

      {kode.aktif && !kode.html.trim() && (
        <div className="p-3.5 rounded-xl text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Mode kode kustom aktif tetapi HTML kosong — website memakai landing page visual CMS sampai HTML
          diisi dan disimpan.
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-3 pt-3 gap-2 flex-wrap">
            <div className="flex items-center gap-1">
              {(['html', 'css', 'js'] as EditorFile[]).map((file) => (
                <button
                  key={file}
                  type="button"
                  onClick={() => setActiveFile(file)}
                  className={`px-3.5 py-2 rounded-t-lg text-xs font-bold border-b-2 transition-colors ${
                    activeFile === file
                      ? 'border-blue-600 text-blue-700 bg-blue-50/60'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {FILE_META[file].label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pb-2">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={livePreview}
                  onChange={(e) => setLivePreview(e.target.checked)}
                  className="accent-blue-600"
                />
                Live preview
              </label>
              <button
                type="button"
                onClick={handlePreviewNow}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview
              </button>
            </div>
          </div>

          <textarea
            ref={textareaRef}
            value={kode[activeFile]}
            onChange={(e) => updateKode(activeFile, e.target.value)}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            wrap="off"
            placeholder={FILE_META[activeFile].placeholder}
            className="w-full h-[560px] resize-y bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed p-4 outline-none placeholder:text-slate-600"
          />

          <div className="flex items-center justify-between gap-2 px-4 py-2 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-100">
            <span>
              {activeFile.toUpperCase()} · {currentLineCount} baris · {currentCharCount} karakter
            </span>
            {dirty ? (
              <span className="text-amber-600 font-bold">● Belum disimpan</span>
            ) : (
              <span className="text-emerald-600 font-bold">✓ Tersimpan</span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-bold text-slate-700">Preview Sebelum Save</span>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              {(
                [
                  { id: 'desktop', icon: Monitor },
                  { id: 'tablet', icon: Tablet },
                  { id: 'mobile', icon: Smartphone },
                ] as Array<{ id: DeviceMode; icon: any }>
              ).map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDevice(id)}
                  className={`p-1.5 rounded-md transition-colors ${
                    device === id ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-100 p-4 overflow-auto">
            <div
              className="mx-auto bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 transition-all"
              style={{ width: DEVICE_WIDTH[device], maxWidth: '100%' }}
            >
              <iframe
                key={previewDoc.length + device + previewDoc.slice(0, 24)}
                title="Preview Landing Page"
                srcDoc={previewDoc}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                className="w-full border-0 bg-white"
                style={{ height: '560px' }}
              />
            </div>
          </div>

          <div className="px-4 py-2.5 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-100">
            Preview menampilkan draft editor. Website publik baru berubah setelah kamu menekan{' '}
            <strong>Simpan &amp; Terapkan</strong>.
          </div>
        </div>
      </div>

      <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
        <FileCode2 className="w-3.5 h-3.5" />
        Tip: gunakan tab HTML/CSS/JS dan Ctrl/Cmd+S untuk menyimpan cepat.
      </div>
    </div>
  );
}

export default LandingCodeEditor;
