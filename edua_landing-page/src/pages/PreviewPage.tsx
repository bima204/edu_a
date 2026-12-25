import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import {
  DEFAULT_SETTINGS,
  SitePreviewProvider,
  applyThemeVariables,
  mergeSiteSettings,
} from '@/services/siteContext';
import { DefaultLandingPage } from '@/pages/LandingPage';
import type { FiturItem, GaleriItem, PublicSiteData } from '@/types/site';

export const PREVIEW_STORAGE_KEY = 'edua_cms_preview';

function normalizePreviewPayload(raw: any): PublicSiteData | null {
  if (!raw) return null;
  const settings = mergeSiteSettings(raw.settings || {});
  const reviews = Array.isArray(raw.reviews) ? raw.reviews : undefined;
  const avg =
    reviews && reviews.length > 0
      ? Number((reviews.reduce((sum: number, r: any) => sum + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1))
      : 0;
  return {
    settings,
    fitur: Array.isArray(raw.fitur) ? (raw.fitur as FiturItem[]) : [],
    galeri: Array.isArray(raw.galeri) ? (raw.galeri as GaleriItem[]) : [],
    tutors: Array.isArray(raw.tutors) ? raw.tutors : undefined,
    reviews,
    reviewStats: raw.reviewStats || (reviews ? { total: reviews.length, average_rating: avg } : undefined),
  };
}

export function PreviewPage() {
  const [data, setData] = useState<PublicSiteData | null>(() => {
    try {
      const raw = localStorage.getItem(PREVIEW_STORAGE_KEY);
      if (raw) return normalizePreviewPayload(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    return null;
  });

  // Fallback: ambil data publik jika belum ada draft
  useEffect(() => {
    let alive = true;
    api
      .get('/site')
      .then((res) => {
        if (!alive) return;
        const incoming = res.data?.data;
        if (!incoming) return;
        setData((prev) => {
          if (prev) return prev;
          return normalizePreviewPayload({
            settings: incoming.settings,
            fitur: incoming.fitur,
            galeri: incoming.galeri,
            tutors: incoming.tutors,
            reviews: incoming.reviews,
            reviewStats: incoming.reviewStats,
          });
        });
      })
      .catch(() => {
        if (!alive) return;
        setData((prev) => prev || { settings: DEFAULT_SETTINGS, fitur: [], galeri: [] });
      });
    return () => {
      alive = false;
    };
  }, []);

  // Terima update draft live dari admin (postMessage)
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== 'edua-preview') return;
      const next = normalizePreviewPayload(event.data.payload);
      if (!next) return;
      try {
        localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(event.data.payload));
      } catch {
        /* ignore */
      }
      setData(next);
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (!data) return;
    applyThemeVariables(data.settings.tema);
    document.documentElement.style.background = '#ffffff';
    document.body.style.margin = '0';
  }, [data]);

  useEffect(() => {
    document.documentElement.classList.add('edua-preview-mode');
    return () => document.documentElement.classList.remove('edua-preview-mode');
  }, []);

  // Canva-style Click-to-Edit: kirim section & teks yang diklik ke CMS parent
  useEffect(() => {
    if (window.parent === window) return;

    const style = document.createElement('style');
    style.id = 'edua-canva-hover-style';
    style.textContent = `
      .edua-preview-mode h1:hover,
      .edua-preview-mode h2:hover,
      .edua-preview-mode h3:hover,
      .edua-preview-mode h4:hover,
      .edua-preview-mode p:hover,
      .edua-preview-mode span:hover,
      .edua-preview-mode a:hover,
      .edua-preview-mode button:hover {
        outline: 2px dashed rgba(20, 45, 136, 0.55) !important;
        outline-offset: 3px !important;
        border-radius: 6px;
        cursor: pointer !important;
      }
    `;
    document.head.appendChild(style);

    const SECTION_MAP: Record<string, string> = {
      hero: 'hero',
      program: 'program',
      fitur: 'keunggulan',
      tentang: 'tentang',
      'visi-misi': 'visi_misi',
      tutor: 'tutor_ulasan',
      ulasan: 'tutor_ulasan',
      galeri: 'galeri',
      cta: 'cta',
      kontak: 'kontak',
    };

    function onClickCapture(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const anchor = target.closest('a');
      if (anchor) e.preventDefault();

      const sectionEl = target.closest('section[id], header, footer') as HTMLElement | null;
      let sectionId = 'hero';
      if (sectionEl) {
        if (sectionEl.tagName === 'HEADER') sectionId = 'header';
        else if (sectionEl.tagName === 'FOOTER') sectionId = 'footer';
        else sectionId = SECTION_MAP[sectionEl.id] || 'hero';
      }

      const textEl = target.closest('h1,h2,h3,h4,p,span,a,button,li') as HTMLElement | null;
      const clickedText = (textEl?.innerText || target.innerText || '').trim().slice(0, 240);

      window.parent.postMessage(
        { type: 'edua-cms-select', sectionId, clickedText },
        window.location.origin,
      );
    }

    document.addEventListener('click', onClickCapture, true);
    return () => {
      document.removeEventListener('click', onClickCapture, true);
      style.remove();
    };
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-sm text-slate-500">
        Memuat preview...
      </div>
    );
  }

  return (
    <SitePreviewProvider data={data}>
      <DefaultLandingPage />
    </SitePreviewProvider>
  );
}

export default PreviewPage;
