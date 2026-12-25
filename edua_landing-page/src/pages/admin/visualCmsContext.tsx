import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '@/services/api';
import { useSite, mergeSiteSettings, SITE_PUBLISHED_KEY } from '@/services/siteContext';
import type {
  SiteSettings,
  FiturItem,
  GaleriItem,
  TutorItem,
  ReviewItem,
  PublicSiteData,
} from '@/types/site';

function featureComparable(f: FiturItem) {
  return {
    judul: f.judul,
    deskripsi: f.deskripsi,
    ikon: f.ikon,
    kategori: f.kategori,
    warna_badge: f.warna_badge,
    urutan: Number(f.urutan) || 0,
    status_aktif: f.status_aktif ? 1 : 0,
  };
}

function galleryComparable(g: GaleriItem) {
  return {
    judul: g.judul,
    kategori: g.kategori || 'Kegiatan',
    deskripsi: g.deskripsi || '',
    url_gambar: g.url_gambar || '',
    urutan: Number(g.urutan) || 0,
    status_aktif: g.status_aktif ? 1 : 0,
  };
}

function tutorComparable(t: TutorItem) {
  return {
    nip: t.nip,
    nama_lengkap: t.nama_lengkap,
    status_kepegawaian: t.status_kepegawaian,
    cabang_nama: t.cabang_nama || '',
    total_mengajar: Number(t.total_mengajar) || 0,
    foto_url: t.foto_url || '',
    urutan: Number(t.urutan) || 0,
    status_aktif: t.status_aktif ? 1 : 0,
  };
}

function reviewComparable(r: ReviewItem) {
  return {
    rating: Number(r.rating) || 5,
    komentar: r.komentar,
    nama_siswa: r.nama_siswa,
    jenjang_siswa: r.jenjang_siswa || '',
    nama_tutor: r.nama_tutor || '',
    status_tampil: r.status_tampil ? 1 : 0,
  };
}

export interface VisualCmsContextValue {
  loading: boolean;
  saving: boolean;
  settings: SiteSettings;
  savedSettings: SiteSettings;
  fitur: FiturItem[];
  savedFitur: FiturItem[];
  galeri: GaleriItem[];
  savedGaleri: GaleriItem[];
  tutors: TutorItem[];
  savedTutors: TutorItem[];
  reviews: ReviewItem[];
  savedReviews: ReviewItem[];
  dirty: boolean;
  output: { type: 'ok' | 'err' | 'info'; text: string } | null;
  setOutput: React.Dispatch<
    React.SetStateAction<{ type: 'ok' | 'err' | 'info'; text: string } | null>
  >;
  previewData: PublicSiteData;
  patchSection: <K extends keyof SiteSettings>(
    key: K,
    patch: Partial<SiteSettings[K]>,
  ) => void;
  setKodeAktif: (aktif: boolean) => void;
  addFitur: () => number;
  updateFitur: (id: number, patch: Partial<FiturItem>) => void;
  removeFitur: (id: number) => void;
  addGaleri: () => number;
  updateGaleri: (id: number, patch: Partial<GaleriItem>) => void;
  removeGaleri: (id: number) => void;
  addTutor: () => number;
  updateTutor: (id: number, patch: Partial<TutorItem>) => void;
  removeTutor: (id: number) => void;
  addReview: () => number;
  updateReview: (id: number, patch: Partial<ReviewItem>) => void;
  removeReview: (id: number) => void;
  handleReset: () => void;
  handleSave: () => Promise<void>;
}

const VisualCmsContext = createContext<VisualCmsContextValue | undefined>(undefined);

export function VisualCmsProvider({ children }: { children: React.ReactNode }) {
  const { data, refreshSite } = useSite();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [output, setOutput] = useState<{ type: 'ok' | 'err' | 'info'; text: string } | null>(null);

  const [settings, setSettings] = useState<SiteSettings>(() => mergeSiteSettings(data.settings));
  const [savedSettings, setSavedSettings] = useState<SiteSettings>(() => mergeSiteSettings(data.settings));
  const [fitur, setFitur] = useState<FiturItem[]>([]);
  const [savedFitur, setSavedFitur] = useState<FiturItem[]>([]);
  const [galeri, setGaleri] = useState<GaleriItem[]>([]);
  const [savedGaleri, setSavedGaleri] = useState<GaleriItem[]>([]);
  const [tutors, setTutors] = useState<TutorItem[]>([]);
  const [savedTutors, setSavedTutors] = useState<TutorItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [savedReviews, setSavedReviews] = useState<ReviewItem[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [setRes, featRes, galRes, tutRes, revRes] = await Promise.all([
        api.get('/admin/settings'),
        api.get('/admin/features'),
        api.get('/admin/gallery'),
        api.get('/admin/tutors'),
        api.get('/admin/reviews'),
      ]);
      const merged = mergeSiteSettings(setRes.data?.data || {});
      const f = (featRes.data?.data || []) as FiturItem[];
      const g = (galRes.data?.data || []) as GaleriItem[];
      const t = (tutRes.data?.data || []) as TutorItem[];
      const r = (revRes.data?.data || []) as ReviewItem[];
      setSettings(merged);
      setSavedSettings(merged);
      setFitur(f);
      setSavedFitur(f);
      setGaleri(g);
      setSavedGaleri(g);
      setTutors(t);
      setSavedTutors(t);
      setReviews(r);
      setSavedReviews(r);
    } catch (err) {
      console.error('load visual cms error:', err);
      setOutput({ type: 'err', text: 'Gagal memuat data CMS dari server.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dirty = useMemo(
    () =>
      JSON.stringify({ s: settings, f: fitur, g: galeri, t: tutors, r: reviews }) !==
      JSON.stringify({ s: savedSettings, f: savedFitur, g: savedGaleri, t: savedTutors, r: savedReviews }),
    [settings, fitur, galeri, tutors, reviews, savedSettings, savedFitur, savedGaleri, savedTutors, savedReviews],
  );

  const previewData: PublicSiteData = useMemo(() => {
    const activeReviews = reviews.filter((r) => Boolean(r.status_tampil));
    const avg =
      activeReviews.length > 0
        ? Number(
            (
              activeReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
              activeReviews.length
            ).toFixed(1),
          )
        : 0;
    return {
      settings,
      fitur: fitur.filter((f) => Boolean(f.status_aktif)),
      galeri: galeri.filter((g) => Boolean(g.status_aktif)),
      tutors: tutors.filter((t) => Boolean(t.status_aktif)),
      reviews: activeReviews,
      reviewStats: {
        total: activeReviews.length,
        average_rating: avg,
      },
    };
  }, [settings, fitur, galeri, tutors, reviews]);

  function patchSection<K extends keyof SiteSettings>(key: K, patch: Partial<SiteSettings[K]>) {
    setSettings((prev) => ({
      ...prev,
      [key]: { ...((prev[key] as any) || {}), ...(patch as any) },
    }));
    setOutput(null);
  }

  function setKodeAktif(aktif: boolean) {
    setSettings((prev) => ({
      ...prev,
      kode_landing: {
        ...(prev.kode_landing || { html: '', css: '', js: '' }),
        aktif,
      },
    }));
    setOutput(null);
  }

  function addFitur(): number {
    const id = -Date.now();
    const item: FiturItem = {
      id,
      judul: 'Program Baru',
      deskripsi: 'Deskripsi singkat program...',
      ikon: 'Sparkles',
      kategori: 'Program',
      warna_badge: '#142d88',
      urutan: fitur.length + 1,
      status_aktif: 1,
    };
    setFitur((prev) => [...prev, item]);
    setOutput(null);
    return id;
  }

  function updateFitur(id: number, patch: Partial<FiturItem>) {
    setFitur((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
    setOutput(null);
  }

  function removeFitur(id: number) {
    setFitur((prev) => prev.filter((f) => f.id !== id));
    setOutput(null);
  }

  function addGaleri(): number {
    const id = -Date.now();
    const item: GaleriItem = {
      id,
      judul: 'Foto Baru',
      kategori: 'Kegiatan',
      deskripsi: '',
      url_gambar: '',
      urutan: galeri.length + 1,
      status_aktif: 1,
    };
    setGaleri((prev) => [...prev, item]);
    setOutput(null);
    return id;
  }

  function updateGaleri(id: number, patch: Partial<GaleriItem>) {
    setGaleri((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
    setOutput(null);
  }

  function removeGaleri(id: number) {
    setGaleri((prev) => prev.filter((g) => g.id !== id));
    setOutput(null);
  }

  function addTutor(): number {
    const id = -Date.now();
    const item: TutorItem = {
      id,
      nip: `TUT-${Date.now().toString().slice(-5)}`,
      nama_lengkap: 'Tutor Baru',
      status_kepegawaian: 'tetap',
      cabang_nama: 'EduA Pusat',
      total_mengajar: 0,
      foto_url: '',
      urutan: tutors.length + 1,
      status_aktif: 1,
    };
    setTutors((prev) => [...prev, item]);
    setOutput(null);
    return id;
  }

  function updateTutor(id: number, patch: Partial<TutorItem>) {
    setTutors((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    setOutput(null);
  }

  function removeTutor(id: number) {
    setTutors((prev) => prev.filter((t) => t.id !== id));
    setOutput(null);
  }

  function addReview(): number {
    const id = -Date.now();
    const item: ReviewItem = {
      id,
      rating: 5,
      komentar: 'Belajar di EduA sangat membantu dan menyenangkan.',
      nama_siswa: 'Siswa Baru',
      jenjang_siswa: 'SMA / SMK',
      nama_tutor: tutors[0]?.nama_lengkap || '',
      dibuat_pada: new Date().toISOString().slice(0, 19).replace('T', ' '),
      status_tampil: 1,
    };
    setReviews((prev) => [item, ...prev]);
    setOutput(null);
    return id;
  }

  function updateReview(id: number, patch: Partial<ReviewItem>) {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    setOutput(null);
  }

  function removeReview(id: number) {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    setOutput(null);
  }

  function handleReset() {
    setSettings(savedSettings);
    setFitur(savedFitur);
    setGaleri(savedGaleri);
    setTutors(savedTutors);
    setReviews(savedReviews);
    setOutput({ type: 'info', text: 'Draft direset ke versi yang tersimpan.' });
  }

  async function handleSave() {
    if (fitur.some((f) => !String(f.judul || '').trim() || !String(f.deskripsi || '').trim())) {
      setOutput({ type: 'err', text: 'Setiap program/fitur wajib memiliki judul dan deskripsi.' });
      return;
    }
    if (galeri.some((g) => g.id < 0 && !String(g.url_gambar || '').trim())) {
      setOutput({ type: 'err', text: 'Foto galeri baru wajib memiliki gambar (upload atau URL).' });
      return;
    }
    if (tutors.some((t) => !String(t.nama_lengkap || '').trim())) {
      setOutput({ type: 'err', text: 'Setiap tutor wajib memiliki nama lengkap.' });
      return;
    }
    if (reviews.some((r) => !String(r.nama_siswa || '').trim() || !String(r.komentar || '').trim())) {
      setOutput({ type: 'err', text: 'Setiap ulasan wajib memiliki nama siswa dan komentar.' });
      return;
    }

    setSaving(true);
    setOutput(null);
    try {
      const settingsKeys = (Object.keys(settings) as Array<keyof SiteSettings>).filter(
        (key) => key !== 'kode_landing',
      );
      const reqs = settingsKeys.map((key) => api.put(`/admin/settings/${key}`, settings[key]));
      if (
        JSON.stringify(settings.kode_landing || {}) !==
        JSON.stringify(savedSettings.kode_landing || {})
      ) {
        reqs.push(
          api.put('/admin/settings/kode_landing', settings.kode_landing || { aktif: false, html: '', css: '', js: '' }),
        );
      }
      await Promise.all(reqs);

      // Simpan fitur (create / update / delete)
      const savedFById = new Map(savedFitur.map((f) => [f.id, f]));
      const draftFIds = new Set(fitur.filter((f) => f.id > 0).map((f) => f.id));
      for (const old of savedFitur) {
        if (!draftFIds.has(old.id)) await api.delete(`/admin/features/${old.id}`);
      }
      for (const f of fitur) {
        const payload = featureComparable(f);
        if (f.id > 0) {
          const old = savedFById.get(f.id);
          if (!old || JSON.stringify(featureComparable(old)) !== JSON.stringify(payload)) {
            await api.put(`/admin/features/${f.id}`, payload);
          }
        } else {
          await api.post('/admin/features', payload);
        }
      }

      // Simpan galeri (create / update / delete)
      const savedGById = new Map(savedGaleri.map((g) => [g.id, g]));
      const draftGIds = new Set(galeri.filter((g) => g.id > 0).map((g) => g.id));
      for (const old of savedGaleri) {
        if (!draftGIds.has(old.id)) await api.delete(`/admin/gallery/${old.id}`);
      }
      for (const g of galeri) {
        const fd = new FormData();
        fd.append('judul', String(g.judul || ''));
        fd.append('kategori', String(g.kategori || 'Kegiatan'));
        fd.append('deskripsi', String(g.deskripsi || ''));
        fd.append('url_gambar', String(g.url_gambar || ''));
        fd.append('urutan', String(Number(g.urutan) || 0));
        fd.append('status_aktif', g.status_aktif ? '1' : '0');
        if (g.id > 0) {
          const old = savedGById.get(g.id);
          if (!old || JSON.stringify(galleryComparable(old)) !== JSON.stringify(galleryComparable(g))) {
            await api.put(`/admin/gallery/${g.id}`, fd, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
          }
        } else {
          await api.post('/admin/gallery', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }
      }

      // Simpan tutor (create / update / delete)
      const savedTById = new Map(savedTutors.map((t) => [t.id, t]));
      const draftTIds = new Set(tutors.filter((t) => t.id > 0).map((t) => t.id));
      for (const old of savedTutors) {
        if (!draftTIds.has(old.id)) await api.delete(`/admin/tutors/${old.id}`);
      }
      for (const t of tutors) {
        const payload = tutorComparable(t);
        if (t.id > 0) {
          const old = savedTById.get(t.id);
          if (!old || JSON.stringify(tutorComparable(old)) !== JSON.stringify(payload)) {
            await api.put(`/admin/tutors/${t.id}`, payload);
          }
        } else {
          await api.post('/admin/tutors', payload);
        }
      }

      // Simpan ulasan (create / update / delete)
      const savedRById = new Map(savedReviews.map((r) => [r.id, r]));
      const draftRIds = new Set(reviews.filter((r) => r.id > 0).map((r) => r.id));
      for (const old of savedReviews) {
        if (!draftRIds.has(old.id)) await api.delete(`/admin/reviews/${old.id}`);
      }
      for (const r of reviews) {
        const payload = reviewComparable(r);
        if (r.id > 0) {
          const old = savedRById.get(r.id);
          if (!old || JSON.stringify(reviewComparable(old)) !== JSON.stringify(payload)) {
            await api.put(`/admin/reviews/${r.id}`, payload);
          }
        } else {
          await api.post('/admin/reviews', payload);
        }
      }

      await Promise.all([load(), refreshSite()]);
      try {
        localStorage.setItem(SITE_PUBLISHED_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
      setOutput({ type: 'ok', text: 'Semua perubahan berhasil disimpan dan diterapkan ke landing page!' });
    } catch (err: any) {
      console.error('save visual cms error:', err);
      setOutput({
        type: 'err',
        text: err.response?.data?.message || 'Gagal menyimpan perubahan. Coba lagi.',
      });
    } finally {
      setSaving(false);
    }
  }

  const value: VisualCmsContextValue = {
    loading,
    saving,
    settings,
    savedSettings,
    fitur,
    savedFitur,
    galeri,
    savedGaleri,
    tutors,
    savedTutors,
    reviews,
    savedReviews,
    dirty,
    output,
    setOutput,
    previewData,
    patchSection,
    setKodeAktif,
    addFitur,
    updateFitur,
    removeFitur,
    addGaleri,
    updateGaleri,
    removeGaleri,
    addTutor,
    updateTutor,
    removeTutor,
    addReview,
    updateReview,
    removeReview,
    handleReset,
    handleSave,
  };

  return <VisualCmsContext.Provider value={value}>{children}</VisualCmsContext.Provider>;
}

export function useVisualCms() {
  const ctx = useContext(VisualCmsContext);
  if (!ctx) throw new Error('useVisualCms must be used inside VisualCmsProvider');
  return ctx;
}
