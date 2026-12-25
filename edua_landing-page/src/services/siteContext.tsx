import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import api from '@/services/api';
import type {
  KodeLandingSettings,
  PublicSiteData,
  SiteSettings,
  TemaSettings,
} from '@/types/site';
import defaultSettingsJson from '../../shared/site-defaults.json';

export const SITE_PUBLISHED_KEY = 'edua_cms_published';

export const DEFAULT_TEMA: TemaSettings = defaultSettingsJson.tema as TemaSettings;

export const DEFAULT_KODE_LANDING: KodeLandingSettings = {
  aktif: false,
  html: '',
  css: '',
  js: '',
};

export const DEFAULT_SETTINGS: SiteSettings = {
  ...(defaultSettingsJson as unknown as SiteSettings),
  kode_landing: {
    ...DEFAULT_KODE_LANDING,
    ...((defaultSettingsJson as any).kode_landing || {}),
  },
};

export function applyThemeVariables(tema?: Partial<TemaSettings>) {
  const merged = { ...DEFAULT_TEMA, ...(tema || {}) };
  const root = document.documentElement;
  root.style.setProperty('--edua-primary', merged.primaryColor);
  root.style.setProperty('--edua-primary-dark', merged.primaryDark);
  root.style.setProperty('--edua-accent', merged.accentColor);
  root.style.setProperty('--edua-btn-start', merged.btnStart);
  root.style.setProperty('--edua-btn-end', merged.btnEnd);
  root.style.setProperty('--edua-btn-text', merged.btnText);
  root.style.setProperty('--edua-wave-left', merged.waveLeft);
  root.style.setProperty('--edua-wave-right', merged.waveRight);
}

function isPlainObject(value: unknown): value is Record<string, any> {
  return Object.prototype.toString.call(value) === '[object Object]';
}

function mergeDeep<T>(base: T, override: unknown): T {
  if (Array.isArray(base)) {
    return (Array.isArray(override) ? [...override] : [...base]) as unknown as T;
  }
  if (isPlainObject(base)) {
    const out: Record<string, any> = { ...base };
    if (isPlainObject(override)) {
      for (const key of Object.keys(override)) {
        if (key in base) {
          out[key] = mergeDeep((base as any)[key], override[key]);
        } else {
          out[key] = override[key];
        }
      }
    }
    return out as T;
  }
  return (override === undefined || override === null ? base : override) as T;
}

interface SiteContextValue {
  data: PublicSiteData;
  loading: boolean;
  error: string | null;
  refreshSite: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicSiteData>({
    settings: DEFAULT_SETTINGS,
    fitur: [],
    galeri: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const publishedRef = useRef<string | null>(null);

  const refreshSite = useCallback(async () => {
    try {
      const res = await api.get('/site');
      if (res.data?.success && res.data.data) {
        const incoming = res.data.data;
        const mergedSettings = mergeSiteSettings(incoming.settings);
        applyThemeVariables(mergedSettings.tema);
        document.title = `${mergedSettings.umum.namaBrand} — ${mergedSettings.umum.tagline}`;
        if (mergedSettings.umum.faviconUrl) {
          let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.head.appendChild(link);
          }
          link.href = mergedSettings.umum.faviconUrl;
        }
        setData({
          settings: mergedSettings,
          fitur: incoming.fitur || [],
          galeri: incoming.galeri || [],
          tutors: incoming.tutors || [],
          reviews: incoming.reviews || [],
          reviewStats: incoming.reviewStats || { total: 0, average_rating: 0 },
        });
        setError(null);
      }
    } catch (err) {
      console.error('Failed to fetch site data:', err);
      setError('Gagal terhubung ke server API.');
      applyThemeVariables(DEFAULT_TEMA);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    applyThemeVariables(DEFAULT_TEMA);
    refreshSite();
  }, [refreshSite]);

  // Sinkronkan tab landing page / preview lain secara otomatis saat admin menekan Publish.
  useEffect(() => {
    try {
      publishedRef.current = localStorage.getItem(SITE_PUBLISHED_KEY);
    } catch {
      publishedRef.current = null;
    }

    const syncIfPublished = () => {
      try {
        const latest = localStorage.getItem(SITE_PUBLISHED_KEY);
        if (latest && latest !== publishedRef.current) {
          publishedRef.current = latest;
          refreshSite();
        }
      } catch {
        /* ignore */
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key !== SITE_PUBLISHED_KEY || !event.newValue) return;
      publishedRef.current = event.newValue;
      refreshSite();
    };
    const onVisibility = () => {
      if (!document.hidden) syncIfPublished();
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', syncIfPublished);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', syncIfPublished);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ data, loading, error, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function mergeSiteSettings(incoming?: Partial<SiteSettings> | null): SiteSettings {
  return mergeDeep(DEFAULT_SETTINGS, incoming || {});
}

export function SitePreviewProvider({
  data,
  children,
}: {
  data: PublicSiteData;
  children: React.ReactNode;
}) {
  const value = React.useMemo<SiteContextValue>(
    () => ({ data, loading: false, error: null, refreshSite: async () => {} }),
    [data],
  );
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
