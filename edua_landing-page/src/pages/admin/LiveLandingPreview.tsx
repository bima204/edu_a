import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Eye,
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { useVisualCms } from '@/pages/admin/visualCmsContext';

export type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export const DEVICE_WIDTH: Record<DeviceMode, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '390px',
};

export interface LiveLandingPreviewProps {
  /** Device yang dipakai preview (controlled dari topbar CMS). */
  device?: DeviceMode;
  onDeviceChange?: (device: DeviceMode) => void;
  /** Jika false, sinkronisasi otomatis draft dijeda (refresh manual tetap bisa). */
  live?: boolean;
  /** Naikkan nilainya untuk memaksa preview mengirim draft terbaru. */
  refreshKey?: number;
  /** Tampilkan header & footer kontrol preview (default true). */
  chrome?: boolean;
  className?: string;
  onVisualSelect?: (info: { sectionId: string; clickedText: string }) => void;
}

const DEVICE_OPTIONS: Array<{ id: DeviceMode; icon: any; title: string }> = [
  { id: 'desktop', icon: Monitor, title: 'Desktop' },
  { id: 'tablet', icon: Tablet, title: 'Tablet' },
  { id: 'mobile', icon: Smartphone, title: 'Handphone' },
];

export function LiveLandingPreview({
  device: controlledDevice,
  onDeviceChange,
  live = true,
  refreshKey = 0,
  chrome = true,
  className = '',
  onVisualSelect,
}: LiveLandingPreviewProps = {}) {
  const { previewData, loading } = useVisualCms();
  const [ownDevice, setOwnDevice] = useState<DeviceMode>('desktop');
  const device = controlledDevice ?? ownDevice;
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const lastRefreshRef = useRef(refreshKey);

  function selectDevice(next: DeviceMode) {
    if (onDeviceChange) onDeviceChange(next);
    else setOwnDevice(next);
  }

  const sendPreview = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ type: 'edua-preview', payload: previewData }, window.location.origin);
    try {
      localStorage.setItem('edua_cms_preview', JSON.stringify(previewData));
    } catch {
      /* ignore */
    }
  }, [previewData]);

  useEffect(() => {
    if (loading || !live) return;
    const timer = window.setTimeout(sendPreview, 60);
    return () => window.clearTimeout(timer);
  }, [previewData, loading, sendPreview, live]);

  useEffect(() => {
    if (refreshKey === lastRefreshRef.current) return;
    lastRefreshRef.current = refreshKey;
    sendPreview();
  }, [refreshKey, sendPreview]);

  useEffect(() => {
    if (!onVisualSelect) return;
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== 'edua-cms-select') return;
      onVisualSelect?.({
        sectionId: String(event.data.sectionId || 'hero'),
        clickedText: String(event.data.clickedText || ''),
      });
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onVisualSelect]);

  if (!chrome) {
    return (
      <div className={`cms-preview-canvas relative h-full w-full min-h-0 p-3 sm:p-4 lg:p-5 ${className}`}>
        <div className="relative flex h-full w-full justify-center overflow-hidden rounded-[26px] border border-white/90 bg-white/75 p-2.5 shadow-[0_32px_80px_-46px_rgba(20,45,136,0.42)] ring-1 ring-slate-200/60 backdrop-blur-xl">
          <div
            className="relative h-full overflow-hidden rounded-[20px] border border-slate-200/70 bg-white shadow-[0_20px_50px_-36px_rgba(15,23,42,0.45)] transition-[width] duration-300 ease-out"
            style={{ width: DEVICE_WIDTH[device], maxWidth: '100%' }}
          >
            <iframe
              ref={iframeRef}
              src="/preview"
              title="Live Preview Landing Page"
              onLoad={sendPreview}
              className="block h-full w-full border-0 bg-white"
              style={{ height: '100%' }}
            />
          </div>
          {!live && (
            <div className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 whitespace-nowrap rounded-full border border-amber-200 bg-white/95 px-3 py-1.5 text-[10px] font-bold text-amber-700 shadow-md backdrop-blur">
              Live preview dijeda — klik Refresh untuk sinkronkan
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-700">Live Preview Landing Page</span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
            DRAFT
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {DEVICE_OPTIONS.map(({ id, icon: Icon, title }) => (
              <button
                key={id}
                type="button"
                title={title}
                onClick={() => selectDevice(id)}
                className={`p-1.5 rounded-md transition-colors ${
                  device === id
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
          <button
            type="button"
            title="Buka preview di tab baru"
            onClick={() => {
              try {
                localStorage.setItem('edua_cms_preview', JSON.stringify(previewData));
              } catch {
                /* ignore */
              }
              window.open('/preview', '_blank');
            }}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Refresh preview"
            onClick={sendPreview}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="bg-slate-100 p-3 flex justify-center overflow-auto">
        <div
          className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 transition-all"
          style={{ width: DEVICE_WIDTH[device], maxWidth: '100%' }}
        >
          <iframe
            ref={iframeRef}
            src="/preview"
            title="Live Preview Landing Page"
            onLoad={sendPreview}
            className="w-full border-0 bg-white"
            style={{ height: '680px' }}
          />
        </div>
      </div>

      <div className="px-4 py-2.5 text-[11px] text-slate-500 bg-slate-50 border-t border-slate-100">
        Preview menampilkan draft editor secara real-time dan tetap aktif saat pindah section. Website
        publik baru berubah setelah <strong>Simpan Semua Perubahan</strong>.
      </div>
    </div>
  );
}

export default LiveLandingPreview;
