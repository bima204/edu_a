import { Link } from 'react-router-dom'
import { useSite } from '@/services/siteContext'
import { mailLink, telLink, waLink } from '@/utils/links'
import Icon from '../ui/Icon'

export default function SiteFooter() {
  const { data } = useSite()
  const { umum, kontak, footer } = data.settings
  const logoSrc = umum.logoUrl || '/images/logo-edua.png'
  const waNumber = kontak.whatsapp || '6281234567890'

  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto grid w-[min(1120px,calc(100%_-_48px))] grid-cols-[minmax(0,1.5fr)_minmax(0,0.65fr)_minmax(0,0.8fr)_minmax(0,1.15fr)] gap-[clamp(28px,4.5vw,60px)] pb-11 pt-14 max-[960px]:grid-cols-2 max-[640px]:w-[calc(100%_-_36px)] max-[560px]:grid-cols-1 max-[560px]:gap-[30px] max-[560px]:pt-10">
        <div data-reveal className="max-[960px]:col-span-full max-[560px]:col-auto">
          <a
            className="inline-flex rounded-[12px] border border-border bg-white px-[11px] py-[7px]"
            href="#beranda"
            aria-label={`${umum.namaBrand || 'EduA Indonesia'} — Beranda`}
          >
            <img
              className="h-[34px] w-auto object-contain"
              src={logoSrc}
              alt={umum.namaBrand || 'EduA Indonesia'}
            />
          </a>
          <p className="mt-[14px] text-[13px] font-bold leading-[1.5] text-ink">
            {umum.tagline || 'Bimbingan Belajar SD, SMP, SMA, Mahasiswa & Umum'}
          </p>
          <p className="mt-[7px] max-w-[320px] text-xs leading-[1.7] text-ink-muted">
            {footer.deskripsi ||
              'Lembaga bimbingan belajar terpercaya untuk SD, SMP, SMA, Mahasiswa, hingga Umum & Pegawai. Belajar lebih nyaman, terarah, dan berprestasi.'}
          </p>
          <ul className="mt-[18px] flex gap-2" aria-label="Media sosial EduA">
            <li>
              <a
                className="grid size-[34px] place-items-center rounded-full bg-ink text-white transition-[background-color,transform] duration-200 hover:-translate-y-[2px] hover:bg-blue hover:text-white"
                href={kontak.instagram || 'https://instagram.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Icon name="instagram" size={16} />
              </a>
            </li>
            <li>
              <a
                className="grid size-[34px] place-items-center rounded-full bg-ink text-white transition-[background-color,transform] duration-200 hover:-translate-y-[2px] hover:bg-blue hover:text-white"
                href={kontak.facebook || 'https://facebook.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <Icon name="facebook" size={16} />
              </a>
            </li>
            <li>
              <a
                className="grid size-[34px] place-items-center rounded-full bg-ink text-white transition-[background-color,transform] duration-200 hover:-translate-y-[2px] hover:bg-blue hover:text-white"
                href={kontak.youtube || 'https://youtube.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <Icon name="youtube" size={16} />
              </a>
            </li>
            <li>
              <a
                className="grid size-[34px] place-items-center rounded-full bg-ink text-white transition-[background-color,transform] duration-200 hover:-translate-y-[2px] hover:bg-blue hover:text-white"
                href={kontak.linkedin || 'https://linkedin.com'}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <Icon name="linkedin" size={16} />
              </a>
            </li>
          </ul>
        </div>

        <nav data-reveal aria-label="Tautan halaman">
          <h3 className="mb-[15px] text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-ink">
            Halaman
          </h3>
          <ul className="grid gap-[9px]">
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#program">
                Program
              </a>
            </li>
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#fitur">
                Keunggulan
              </a>
            </li>
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#tentang">
                Tentang
              </a>
            </li>
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#visi-misi">
                Visi &amp; Misi
              </a>
            </li>
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#tutor">
                Tutor
              </a>
            </li>
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#galeri">
                Galeri
              </a>
            </li>
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#kontak">
                Kontak
              </a>
            </li>
          </ul>
        </nav>

        <nav data-reveal aria-label="Tautan portal dan program">
          <h3 className="mb-[15px] text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-ink">
            Portal &amp; Program
          </h3>
          <ul className="grid gap-[9px]">
            <li>
              <Link className="text-[12.5px] font-semibold text-blue transition-colors duration-200 hover:text-blue-dark" to="/daftar">
                Daftar Siswa Baru
              </Link>
            </li>
            <li>
              <Link className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" to="/login">
                Portal Siswa &amp; Tutor
              </Link>
            </li>
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#program">
                SD &amp; SMP
              </a>
            </li>
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#program">
                SMA &amp; UTBK
              </a>
            </li>
            <li>
              <a className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue" href="#program">
                Mahasiswa &amp; Umum
              </a>
            </li>
            <li>
              <a
                className="text-[12.5px] text-ink-muted transition-colors duration-200 hover:text-blue"
                href={waLink(
                  waNumber,
                  'Halo EduA Indonesia, saya ingin mendaftar kelas di EduA. Boleh dibantu informasi program dan jadwalnya?',
                )}
                target="_blank"
                rel="noreferrer"
              >
                Konsultasi Program
              </a>
            </li>
          </ul>
        </nav>

        <div data-reveal>
          <h3 className="mb-[15px] text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-ink">
            Kontak
          </h3>
          <ul className="grid gap-[10px]">
            <li className="flex items-start gap-2 text-[11.5px] leading-[1.55] text-ink-muted">
              <Icon name="mapPin" size={15} className="mt-[2px] flex-none text-blue" />
              <span>{kontak.alamat || 'Jl. Pendidikan Raya No. 88, Bandung, Jawa Barat'}</span>
            </li>
            <li className="flex items-start gap-2 text-[11.5px] leading-[1.55] text-ink-muted">
              <Icon name="phone" size={15} className="mt-[2px] flex-none text-blue" />
              <a className="text-ink-muted hover:text-blue" href={telLink(kontak.telepon || '+62 812-3456-7890')}>
                {kontak.telepon || '+62 812-3456-7890'}
              </a>
            </li>
            <li className="flex items-start gap-2 text-[11.5px] leading-[1.55] text-ink-muted">
              <Icon name="mail" size={15} className="mt-[2px] flex-none text-blue" />
              <a className="text-ink-muted hover:text-blue" href={mailLink(kontak.email || 'owner@edua.id')}>
                {kontak.email || 'owner@edua.id'}
              </a>
            </li>
            <li className="flex items-start gap-2 text-[11.5px] leading-[1.55] text-ink-muted">
              <Icon name="clock" size={15} className="mt-[2px] flex-none text-blue" />
              <span>{kontak.jamOperasional || 'Senin - Sabtu, 08.00 - 20.00 WIB'}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto flex w-[min(1120px,calc(100%_-_48px))] items-center justify-between gap-4 border-t border-border pb-[22px] pt-[18px] text-[11px] text-ink-muted max-[640px]:w-[calc(100%_-_36px)] max-[560px]:flex-col max-[560px]:items-start max-[560px]:gap-2">
        <p>{footer.copyright || '© 2026 EduA Indonesia'}</p>
        <a className="font-semibold text-ink-soft hover:text-blue" href="#beranda">
          Kembali ke atas ↑
        </a>
      </div>
    </footer>
  )
}
