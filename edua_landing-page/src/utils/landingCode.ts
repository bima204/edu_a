import type { PublicSiteData } from '@/types/site';

export interface LandingCodeDraft {
  html: string;
  css: string;
  js: string;
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Bangun dokumen HTML lengkap dari draft kode (HTML + CSS + JS).
 * Mendukung html berupa fragmen maupun dokumen penuh (<!DOCTYPE html>).
 */
export function buildLandingDocument(
  draft: LandingCodeDraft,
  opts: { baseHref?: string; title?: string } = {},
): string {
  const html = draft.html || '';
  const css = draft.css || '';
  const js = (draft.js || '').replace(/<\/script/gi, '<\\/script');
  const base = opts.baseHref ? `<base href="${escapeHtml(opts.baseHref)}" />` : '';
  const title = escapeHtml(opts.title || 'EduA Indonesia');

  const isFullDoc = /<html[\s>]/i.test(html) || /<!doctype/i.test(html);

  if (!isFullDoc) {
    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${base}
<title>${title}</title>
<style>
${css}
</style>
</head>
<body>
${html}
<script>
${js}
</script>
</body>
</html>`;
  }

  let doc = html;
  if (base && !/<base[\s>]/i.test(doc)) {
    if (/<head[\s>]/i.test(doc)) {
      doc = doc.replace(/<head[^>]*>/i, (m) => `${m}\n${base}`);
    } else if (/<html[^>]*>/i.test(doc)) {
      doc = doc.replace(/<html[^>]*>/i, (m) => `${m}\n<head>${base}</head>`);
    } else {
      doc = `${base}\n${doc}`;
    }
  }

  if (css) {
    const styleTag = `<style data-edua-cms>\n${css}\n</style>`;
    if (/<\/head>/i.test(doc)) {
      doc = doc.replace(/<\/head>/i, `${styleTag}\n</head>`);
    } else {
      doc = `${styleTag}\n${doc}`;
    }
  }

  if (js) {
    const scriptTag = `<script data-edua-cms>\n${js}\n</script>`;
    if (/<\/body>/i.test(doc)) {
      doc = doc.replace(/<\/body>/i, `${scriptTag}\n</body>`);
    } else {
      doc = `${doc}\n${scriptTag}`;
    }
  }

  return doc;
}

/**
 * Template landing page siap pakai yang dibangun dari konten CMS saat ini.
 * Bisa dijadikan titik awal untuk diedit bebas di editor kode.
 */
export function buildStarterTemplate(site: PublicSiteData): LandingCodeDraft {
  const s = site.settings;
  const tema = s.tema;
  const fitur = site.fitur || [];
  const galeri = site.galeri || [];

  const fiturCards = fitur
    .map(
      (f) => `
        <article class="card">
          <div class="card-icon">${escapeHtml((f.judul || '•').trim().charAt(0).toUpperCase())}</div>
          <span class="badge">${escapeHtml(f.kategori || 'Program')}</span>
          <h3>${escapeHtml(f.judul)}</h3>
          <p>${escapeHtml(f.deskripsi)}</p>
        </article>`,
    )
    .join('');

  const galeriItems = galeri
    .map(
      (g) => `
        <figure class="gallery-item">
          <img src="${escapeHtml(g.url_gambar)}" alt="${escapeHtml(g.judul)}" loading="lazy" />
          <figcaption>
            <strong>${escapeHtml(g.judul)}</strong>
            <span>${escapeHtml(g.kategori || '')}</span>
          </figcaption>
        </figure>`,
    )
    .join('');

  const badgeList = (s.hero.badgeList || [])
    .map((b) => `<span class="pill">${escapeHtml(b)}</span>`)
    .join('');

  const statItems = (s.statistik.items || [])
    .map(
      (it) => `
        <div class="stat">
          <strong>${escapeHtml(it.angka)}</strong>
          <span>${escapeHtml(it.label)}</span>
        </div>`,
    )
    .join('');

  const misiList = (s.visi_misi.misiList || [])
    .map((m) => `<li>${escapeHtml(m)}</li>`)
    .join('');

  const keunggulan = (s.tentang.poinKeunggulan || [])
    .map((p) => `<li>${escapeHtml(p)}</li>`)
    .join('');

  const html = `<!-- =========================================================
     LANDING PAGE EDUA — EDIT BEBAS DI SINI (HTML)
     Preview & simpan dari menu CMS -> Editor Kode Landing.
     Gunakan class dari tab CSS atau tambahkan gaya inline sendiri.
     ========================================================= -->
<header class="site-header" id="top">
  <div class="container header-inner">
    <a href="#top" class="brand">
      ${s.umum.logoUrl ? `<img src="${escapeHtml(s.umum.logoUrl)}" alt="Logo" class="brand-logo" />` : ''}
      <span>${escapeHtml(s.umum.namaBrand)}</span>
    </a>
    <button class="nav-toggle" id="navToggle" aria-label="Buka menu">☰</button>
    <nav class="nav" id="primaryNav">
      <a href="#program">Program</a>
      <a href="#tentang">Tentang</a>
      <a href="#galeri">Galeri</a>
      <a href="#kontak">Kontak</a>
      <a href="/login" class="btn btn-primary">${escapeHtml(s.tombol.navTeks)}</a>
    </nav>
  </div>
</header>

<main>
  <section class="hero">
    <div class="container hero-grid">
      <div class="hero-copy">
        <span class="eyebrow">${escapeHtml(s.hero.eyebrow)}</span>
        <h1>${escapeHtml(s.hero.judul)}</h1>
        <p class="lead">${escapeHtml(s.hero.subjudul)}</p>
        <div class="pills">${badgeList}</div>
        <div class="actions">
          ${s.tombol.ctaUtamaTampil ? `<a class="btn btn-primary btn-lg" href="${escapeHtml(s.tombol.ctaUtamaLink)}">${escapeHtml(s.tombol.ctaUtamaTeks)}</a>` : ''}
          ${s.tombol.ctaSekunderTampil ? `<a class="btn btn-outline btn-lg" href="${escapeHtml(s.tombol.ctaSekunderLink)}">${escapeHtml(s.tombol.ctaSekunderTeks)}</a>` : ''}
        </div>
      </div>
      <div class="hero-visual">
        <img src="${escapeHtml(s.hero.gambarHeroUrl)}" alt="Belajar di ${escapeHtml(s.umum.namaBrand)}" />
        <div class="floating-card">
          <strong>${escapeHtml(s.hero.judulKartuPreview)}</strong>
          <p>${escapeHtml(s.hero.subjudulKartuPreview)}</p>
        </div>
      </div>
    </div>
  </section>

  <section class="stats">
    <div class="container stats-grid">${statItems}</div>
  </section>

  <section id="program" class="section">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">PROGRAM & KEUNGGULAN</span>
        <h2>Pilih program yang paling pas</h2>
      </div>
      <div class="grid cards">${fiturCards}</div>
    </div>
  </section>

  <section id="tentang" class="section section-alt">
    <div class="container about-grid">
      <div>
        <span class="eyebrow">${escapeHtml(s.tentang.eyebrow)}</span>
        <h2>${escapeHtml(s.tentang.judul)}</h2>
        <p>${escapeHtml(s.tentang.deskripsi)}</p>
        <p>${escapeHtml(s.tentang.paragraf2)}</p>
        <ul class="check-list">${keunggulan}</ul>
      </div>
      <img class="about-image" src="${escapeHtml(s.tentang.gambarUrl)}" alt="Tentang ${escapeHtml(s.umum.namaBrand)}" loading="lazy" />
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">${escapeHtml(s.visi_misi.eyebrow)}</span>
        <h2>${escapeHtml(s.visi_misi.judulSection)}</h2>
      </div>
      <div class="grid two">
        <article class="panel">
          <h3>${escapeHtml(s.visi_misi.visiJudul)}</h3>
          <p>${escapeHtml(s.visi_misi.visiIsi)}</p>
        </article>
        <article class="panel">
          <h3>${escapeHtml(s.visi_misi.misiJudul)}</h3>
          <ul class="check-list">${misiList}</ul>
        </article>
      </div>
    </div>
  </section>

  ${galeriItems ? `<section id="galeri" class="section section-alt">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">GALERI</span>
        <h2>Kegiatan belajar seru kami</h2>
      </div>
      <div class="grid gallery">${galeriItems}</div>
    </div>
  </section>` : ''}

  <section class="cta-band">
    <div class="container cta-inner">
      <div>
        <h2>${escapeHtml(s.cta.judul)}</h2>
        <p>${escapeHtml(s.cta.subjudul)}</p>
      </div>
      <a class="btn btn-light btn-lg" href="${escapeHtml(s.cta.tombolLink)}">${escapeHtml(s.cta.tombolTeks)}</a>
    </div>
  </section>

  <section id="kontak" class="section">
    <div class="container contact-grid">
      <div>
        <span class="eyebrow">${escapeHtml(s.kontak.eyebrow)}</span>
        <h2>${escapeHtml(s.kontak.judul)}</h2>
        <p>${escapeHtml(s.kontak.subjudul)}</p>
        <ul class="contact-list">
          <li><strong>Alamat:</strong> ${escapeHtml(s.kontak.alamat)}</li>
          <li><strong>Email:</strong> <a href="mailto:${escapeHtml(s.kontak.email)}">${escapeHtml(s.kontak.email)}</a></li>
          <li><strong>Telepon:</strong> ${escapeHtml(s.kontak.telepon)}</li>
          <li><strong>Jam:</strong> ${escapeHtml(s.kontak.jamOperasional)}</li>
        </ul>
      </div>
      <form class="contact-form" id="contactForm">
        <input name="nama" placeholder="Nama lengkap" required />
        <input name="email" type="email" placeholder="Email" required />
        <input name="telepon" placeholder="No. WhatsApp" />
        <input name="subjek" placeholder="Subjek" />
        <textarea name="pesan" rows="4" placeholder="Tulis pesan..." required></textarea>
        <button type="submit" class="btn btn-primary">Kirim Pesan</button>
        <p class="form-note" id="formNote"></p>
      </form>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="container footer-inner">
    <div>
      <strong>${escapeHtml(s.umum.namaBrand)}</strong>
      <p>${escapeHtml(s.footer.deskripsi)}</p>
    </div>
    <p class="copyright">${escapeHtml(s.footer.copyright)}</p>
  </div>
</footer>`;

  const css = `/* ================= LANDING PAGE EDUA — CSS ================= */
:root {
  --primary: ${tema.primaryColor};
  --primary-dark: ${tema.primaryDark};
  --accent: ${tema.accentColor};
  --btn-start: ${tema.btnStart};
  --btn-end: ${tema.btnEnd};
  --btn-text: ${tema.btnText};
  --bg: #ffffff;
  --bg-alt: #f4f7fb;
  --ink: #0f172a;
  --muted: #64748b;
  --border: #e2e8f0;
  --radius: 18px;
  --shadow: 0 20px 45px -25px rgba(15, 23, 42, 0.35);
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
  color: var(--ink);
  background: var(--bg);
  line-height: 1.6;
}
img { max-width: 100%; display: block; }
a { color: inherit; text-decoration: none; }
.container { width: min(1140px, 92%); margin: 0 auto; }
.eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: var(--primary);
  margin-bottom: 0.6rem;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.header-inner { display: flex; align-items: center; justify-content: space-between; min-height: 68px; gap: 1rem; }
.brand { display: flex; align-items: center; gap: 0.55rem; font-weight: 800; font-size: 1.1rem; color: var(--primary-dark); }
.brand-logo { height: 36px; width: auto; }
.nav { display: flex; align-items: center; gap: 1.4rem; font-size: 0.9rem; font-weight: 600; color: #334155; }
.nav a:hover { color: var(--primary); }
.nav-toggle { display: none; border: 0; background: transparent; font-size: 1.4rem; cursor: pointer; }

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 999px;
  padding: 0.65rem 1.25rem;
  font-weight: 700;
  font-size: 0.88rem;
  border: 1px solid transparent;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}
.btn:hover { transform: translateY(-1px); }
.btn-lg { padding: 0.85rem 1.6rem; font-size: 0.95rem; }
.btn-primary {
  background: linear-gradient(135deg, var(--btn-start), var(--btn-end));
  color: var(--btn-text);
  box-shadow: 0 12px 25px -12px var(--primary);
}
.btn-outline { background: #fff; border-color: var(--border); color: var(--ink); }
.btn-light { background: #fff; color: var(--primary-dark); }

.hero { padding: 4.5rem 0 3.5rem; background: radial-gradient(circle at 85% 10%, var(--wave-right, #fee2e2), transparent 45%), radial-gradient(circle at 5% 30%, var(--wave-left, #dbeafe), transparent 45%); }
.hero-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 3rem; align-items: center; }
.hero h1 { font-size: clamp(2.1rem, 4vw, 3.3rem); line-height: 1.12; margin: 0 0 1rem; letter-spacing: -0.02em; }
.lead { color: var(--muted); font-size: 1.02rem; max-width: 54ch; }
.pills { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1.2rem 0 1.6rem; }
.pill { background: #fff; border: 1px solid var(--border); border-radius: 999px; padding: 0.4rem 0.8rem; font-size: 0.76rem; font-weight: 600; color: #334155; }
.actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
.hero-visual { position: relative; }
.hero-visual img { border-radius: 26px; box-shadow: var(--shadow); aspect-ratio: 4 / 3; object-fit: cover; width: 100%; }
.floating-card { position: absolute; left: -1.2rem; bottom: -1.4rem; background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 0.9rem 1.1rem; box-shadow: var(--shadow); max-width: 240px; }
.floating-card strong { display: block; font-size: 0.85rem; }
.floating-card p { margin: 0.25rem 0 0; font-size: 0.76rem; color: var(--muted); }

.stats { padding: 1.8rem 0; background: var(--primary-dark); color: #fff; }
.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; text-align: center; }
.stat strong { display: block; font-size: 1.6rem; }
.stat span { font-size: 0.78rem; opacity: 0.8; }

.section { padding: 4.5rem 0; }
.section-alt { background: var(--bg-alt); }
.section-head { text-align: center; max-width: 640px; margin: 0 auto 2.4rem; }
.section-head h2, .about-grid h2 { font-size: clamp(1.6rem, 3vw, 2.2rem); margin: 0 0 0.6rem; letter-spacing: -0.02em; }
.grid { display: grid; gap: 1.2rem; }
.cards { grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); }
.two { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
.card, .panel { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 1.4rem; box-shadow: 0 12px 30px -26px rgba(15, 23, 42, 0.4); }
.card h3, .panel h3 { margin: 0.65rem 0 0.4rem; font-size: 1.05rem; }
.card p, .panel p { margin: 0; color: var(--muted); font-size: 0.9rem; }
.card-icon { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); }
.badge { display: inline-block; margin-top: 0.7rem; font-size: 0.68rem; font-weight: 700; color: var(--primary); background: color-mix(in srgb, var(--primary) 10%, #fff); padding: 0.2rem 0.55rem; border-radius: 999px; }

.about-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 2.5rem; align-items: center; }
.about-grid p { color: var(--muted); }
.about-image { border-radius: var(--radius); box-shadow: var(--shadow); width: 100%; aspect-ratio: 4/3; object-fit: cover; }
.check-list { list-style: none; padding: 0; margin: 1rem 0 0; display: grid; gap: 0.6rem; }
.check-list li { position: relative; padding-left: 1.7rem; font-size: 0.92rem; }
.check-list li::before { content: "✓"; position: absolute; left: 0; top: 0; width: 1.15rem; height: 1.15rem; border-radius: 50%; background: var(--primary); color: #fff; font-size: 0.7rem; display: grid; place-items: center; }

.gallery { grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); }
.gallery-item { margin: 0; border-radius: var(--radius); overflow: hidden; background: #fff; border: 1px solid var(--border); }
.gallery-item img { width: 100%; aspect-ratio: 4/3; object-fit: cover; }
.gallery-item figcaption { padding: 0.8rem 1rem; display: flex; flex-direction: column; gap: 0.15rem; }
.gallery-item figcaption span { font-size: 0.75rem; color: var(--muted); }

.cta-band { padding: 3.2rem 0; background: linear-gradient(120deg, var(--primary-dark), var(--primary)); color: #fff; }
.cta-inner { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap; }
.cta-inner h2 { margin: 0 0 0.35rem; font-size: clamp(1.4rem, 2.6vw, 2rem); }
.cta-inner p { margin: 0; opacity: 0.86; }

.contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem; }
.contact-list { list-style: none; padding: 0; margin: 1.2rem 0 0; display: grid; gap: 0.45rem; font-size: 0.9rem; color: #334155; }
.contact-form { display: grid; gap: 0.75rem; background: var(--bg-alt); padding: 1.4rem; border-radius: var(--radius); border: 1px solid var(--border); }
.contact-form input, .contact-form textarea { width: 100%; padding: 0.75rem 0.9rem; border-radius: 12px; border: 1px solid var(--border); font: inherit; background: #fff; }
.contact-form input:focus, .contact-form textarea:focus { outline: 2px solid color-mix(in srgb, var(--primary) 35%, transparent); border-color: var(--primary); }
.form-note { margin: 0; font-size: 0.8rem; color: var(--muted); min-height: 1rem; }

.site-footer { border-top: 1px solid var(--border); padding: 2rem 0; background: #fff; }
.footer-inner { display: flex; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap; align-items: center; }
.site-footer p { margin: 0.3rem 0 0; color: var(--muted); font-size: 0.85rem; max-width: 60ch; }
.copyright { font-size: 0.8rem !important; }

[data-reveal] { opacity: 0; transform: translateY(18px); transition: opacity 0.6s ease, transform 0.6s ease; }
[data-reveal].is-visible { opacity: 1; transform: none; }

@media (max-width: 860px) {
  .hero-grid, .about-grid, .contact-grid { grid-template-columns: 1fr; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
  .nav { display: none; position: absolute; top: 68px; left: 0; right: 0; background: #fff; border-bottom: 1px solid var(--border); flex-direction: column; align-items: stretch; padding: 0.8rem 5%; gap: 0.6rem; }
  .nav.open { display: flex; }
  .nav-toggle { display: block; }
  .floating-card { left: 0.8rem; bottom: -1rem; }
}`;

  const js = `// ================= LANDING PAGE EDUA — JS =================
(function () {
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('primaryNav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
      });
    });
  }

  // Animasi muncul saat scroll
  var revealTargets = document.querySelectorAll('.card, .panel, .gallery-item, .about-image');
  revealTargets.forEach(function (el) {
    el.setAttribute('data-reveal', '');
  });
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach(function (el) { observer.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Form kontak -> API /api/contact
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var payload = {};
      data.forEach(function (value, key) { payload[key] = value; });
      if (note) note.textContent = 'Mengirim pesan...';
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) { return res.json(); })
        .then(function (res) {
          if (res && res.success) {
            form.reset();
            if (note) note.textContent = res.message || 'Pesan berhasil dikirim!';
          } else {
            if (note) note.textContent = (res && res.message) || 'Gagal mengirim pesan.';
          }
        })
        .catch(function () {
          if (note) note.textContent = 'Gagal terhubung ke server. Coba lagi nanti.';
        });
    });
  }
})();`;

  return { html, css, js };
}
