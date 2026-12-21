import React, { useState } from 'react'
import { useSite } from '@/services/siteContext'
import { mailLink, telLink, waLink } from '@/utils/links'
import ButtonLink from '../ui/ButtonLink'
import GridDecor from '../ui/GridDecor'
import Icon from '../ui/Icon'
import SectionHeading from '../ui/SectionHeading'

export default function ContactSection() {
  const { data } = useSite()
  const { kontak } = data.settings
  const waNumber = kontak.whatsapp || '6281234567890'

  const [form, setForm] = useState({
    nama: '',
    email: '',
    telepon: '',
    subjek: 'Konsultasi Program',
    pesan: '',
  })
  const [feedback, setFeedback] = useState<string>('')

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    const message = [
      'Halo EduA Indonesia, saya ingin berkonsultasi.',
      `Nama: ${form.nama}`,
      `Email: ${form.email}`,
      form.telepon ? `No. WhatsApp: ${form.telepon}` : '',
      `Jenjang / Topik: ${form.subjek}`,
      `Pesan: ${form.pesan}`,
    ]
      .filter(Boolean)
      .join('\n')

    window.open(waLink(waNumber, message), '_blank', 'noopener,noreferrer')
    setFeedback(
      'Pesan sudah disiapkan di WhatsApp. Silakan lanjutkan pengiriman di sana agar tim EduA segera merespons.',
    )
    setForm({
      nama: '',
      email: '',
      telepon: '',
      subjek: 'Konsultasi Program',
      pesan: '',
    })
  }

  return (
    <section
      className="relative scroll-mt-[100px] max-[1080px]:scroll-mt-[92px] overflow-hidden bg-surface py-[clamp(60px,6.6vw,88px)]"
      id="kontak"
      aria-labelledby="contact-title"
    >
      <GridDecor />

      <div className="relative z-[1] mx-auto grid w-[min(1120px,calc(100%_-_48px))] grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] items-start gap-[clamp(32px,5vw,60px)] max-[920px]:mx-auto max-[920px]:max-w-[620px] max-[920px]:grid-cols-1 max-[640px]:w-[calc(100%_-_36px)]">
        <div>
          <SectionHeading
            align="left"
            eyebrow={kontak.eyebrow || 'Pendaftaran & Kontak'}
            id="contact-title"
            title={
              kontak.judul || (
                <>
                  Konsultasi &amp; Daftar dalam <span className="text-blue">Hitungan Menit</span>
                </>
              )
            }
            description={
              kontak.subjudul ||
              'Tanyakan biaya, pilihan tutor, atau jadwal kelas untuk jenjang SD, SMP, SMA, Mahasiswa, maupun Umum & Pegawai. Tim EduA siap membantu.'
            }
          />

          <ol data-reveal className="grid gap-[14px]">
            <li className="flex items-start gap-3">
              <span className="grid size-[30px] flex-none place-items-center rounded-full bg-[linear-gradient(150deg,#3f7bff,#1d4ed8)] text-[11px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(47,107,255,0.8)]">
                1
              </span>
              <div>
                <strong className="block text-[13.5px] font-bold leading-[1.35] text-ink">
                  Pilih jenjang
                </strong>
                <p className="mt-[2px] text-xs leading-[1.55] text-ink-muted">
                  Tentukan jenjang atau kebutuhan belajarmu, dari SD hingga umum &amp; pegawai.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid size-[30px] flex-none place-items-center rounded-full bg-[linear-gradient(150deg,#3f7bff,#1d4ed8)] text-[11px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(47,107,255,0.8)]">
                2
              </span>
              <div>
                <strong className="block text-[13.5px] font-bold leading-[1.35] text-ink">
                  Daftar Online atau Chat WA
                </strong>
                <p className="mt-[2px] text-xs leading-[1.55] text-ink-muted">
                  Isi form pendaftaran online atau konsultasi dengan tim EduA untuk pilih tutor terbaik.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="grid size-[30px] flex-none place-items-center rounded-full bg-[linear-gradient(150deg,#3f7bff,#1d4ed8)] text-[11px] font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(47,107,255,0.8)]">
                3
              </span>
              <div>
                <strong className="block text-[13.5px] font-bold leading-[1.35] text-ink">
                  Atur jadwal &amp; mulai belajar
                </strong>
                <p className="mt-[2px] text-xs leading-[1.55] text-ink-muted">
                  Pantau jadwal, tagihan, dan progres belajar langsung dari Portal Siswa.
                </p>
              </div>
            </li>
          </ol>

          <ul data-reveal className="mt-5 grid gap-2">
            <li className="flex items-start gap-[10px] rounded-[12px] border border-border bg-white/[0.72] px-3 py-[9px]">
              <span className="grid size-[30px] flex-none place-items-center rounded-[9px] bg-blue-soft text-blue">
                <Icon name="mapPin" size={16} />
              </span>
              <div className="flex min-w-0 flex-col gap-px">
                <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  Alamat
                </span>
                <span className="text-xs font-medium leading-[1.5] text-ink-soft [overflow-wrap:anywhere]">
                  {kontak.alamat || 'Jl. Pendidikan Raya No. 88, Bandung, Jawa Barat'}
                </span>
              </div>
            </li>
            <li className="flex items-start gap-[10px] rounded-[12px] border border-border bg-white/[0.72] px-3 py-[9px]">
              <span className="grid size-[30px] flex-none place-items-center rounded-[9px] bg-blue-soft text-blue">
                <Icon name="phone" size={16} />
              </span>
              <div className="flex min-w-0 flex-col gap-px">
                <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  Telepon
                </span>
                <a
                  className="text-xs font-medium leading-[1.5] text-ink-soft [overflow-wrap:anywhere] hover:text-blue"
                  href={telLink(kontak.telepon || '+62 812-3456-7890')}
                >
                  {kontak.telepon || '+62 812-3456-7890'}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-[10px] rounded-[12px] border border-border bg-white/[0.72] px-3 py-[9px]">
              <span className="grid size-[30px] flex-none place-items-center rounded-[9px] bg-blue-soft text-blue">
                <Icon name="mail" size={16} />
              </span>
              <div className="flex min-w-0 flex-col gap-px">
                <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  Email
                </span>
                <a
                  className="text-xs font-medium leading-[1.5] text-ink-soft [overflow-wrap:anywhere] hover:text-blue"
                  href={mailLink(kontak.email || 'owner@edua.id')}
                >
                  {kontak.email || 'owner@edua.id'}
                </a>
              </div>
            </li>
            <li className="flex items-start gap-[10px] rounded-[12px] border border-border bg-white/[0.72] px-3 py-[9px]">
              <span className="grid size-[30px] flex-none place-items-center rounded-[9px] bg-blue-soft text-blue">
                <Icon name="clock" size={16} />
              </span>
              <div className="flex min-w-0 flex-col gap-px">
                <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  Jam Operasional
                </span>
                <span className="text-xs font-medium leading-[1.5] text-ink-soft [overflow-wrap:anywhere]">
                  {kontak.jamOperasional || 'Senin - Sabtu, 08.00 - 20.00 WIB'}
                </span>
              </div>
            </li>
          </ul>
        </div>

        <div className="grid gap-[14px]">
          <div
            data-reveal
            className="relative overflow-hidden rounded-xl border border-border bg-white p-[clamp(22px,3vw,30px)] shadow-card before:absolute before:inset-x-0 before:top-0 before:h-[5px] before:bg-[linear-gradient(90deg,#8fc2fb,#2f6bff_55%,#142d88)] before:content-['']"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-[42px] flex-none place-items-center rounded-[13px] bg-[#e8f9f1] text-[#059669]">
                <Icon name="whatsapp" size={20} />
              </span>
              <div>
                <h3 className="text-[18px] font-bold tracking-[-0.02em] text-ink">
                  Konsultasi Gratis via WhatsApp
                </h3>
                <p className="mt-[3px] text-[11px] leading-[1.55] text-ink-muted">
                  Isi formulir ini untuk membuka WhatsApp dengan pesan konsultasi yang sudah terisi otomatis.
                </p>
              </div>
            </div>

            <form className="mt-5 grid gap-[13px]" onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-[11px] max-[560px]:grid-cols-1">
                <label className="flex flex-col gap-[5px]">
                  <span className="text-[10.5px] font-bold text-ink-soft">Nama lengkap *</span>
                  <input
                    className="w-full rounded-[11px] border border-border-strong bg-surface px-3 py-[11px] text-[12.5px] text-ink transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-[#9aa6ba] focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(47,107,255,0.13)] focus:outline-none"
                    type="text"
                    name="nama"
                    value={form.nama}
                    onChange={handleChange}
                    placeholder="Nama lengkap"
                    required
                  />
                </label>

                <label className="flex flex-col gap-[5px]">
                  <span className="text-[10.5px] font-bold text-ink-soft">Email *</span>
                  <input
                    className="w-full rounded-[11px] border border-border-strong bg-surface px-3 py-[11px] text-[12.5px] text-ink transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-[#9aa6ba] focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(47,107,255,0.13)] focus:outline-none"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="email@contoh.com"
                    required
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-[11px] max-[560px]:grid-cols-1">
                <label className="flex flex-col gap-[5px]">
                  <span className="text-[10.5px] font-bold text-ink-soft">No. WhatsApp</span>
                  <input
                    className="w-full rounded-[11px] border border-border-strong bg-surface px-3 py-[11px] text-[12.5px] text-ink transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-[#9aa6ba] focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(47,107,255,0.13)] focus:outline-none"
                    type="tel"
                    name="telepon"
                    value={form.telepon}
                    onChange={handleChange}
                    placeholder="0812-xxxx-xxxx"
                  />
                </label>

                <label className="flex flex-col gap-[5px]">
                  <span className="text-[10.5px] font-bold text-ink-soft">Jenjang / Topik</span>
                  <select
                    className="w-full rounded-[11px] border border-border-strong bg-surface px-3 py-[11px] text-[12.5px] text-ink transition-[border-color,box-shadow,background-color] duration-200 focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(47,107,255,0.13)] focus:outline-none"
                    name="subjek"
                    value={form.subjek}
                    onChange={handleChange}
                  >
                    <option value="Konsultasi Program">Konsultasi Program</option>
                    <option value="SD & SMP">SD &amp; SMP</option>
                    <option value="SMA & UTBK">SMA &amp; UTBK</option>
                    <option value="Mahasiswa & Umum">Mahasiswa &amp; Umum</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-[5px]">
                <span className="text-[10.5px] font-bold text-ink-soft">Pesan *</span>
                <textarea
                  className="min-h-[90px] w-full resize-y rounded-[11px] border border-border-strong bg-surface px-3 py-[11px] text-[12.5px] text-ink transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-[#9aa6ba] focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(47,107,255,0.13)] focus:outline-none"
                  name="pesan"
                  value={form.pesan}
                  onChange={handleChange}
                  placeholder="Tulis kebutuhan belajar atau jadwal yang diinginkan..."
                  required
                />
              </label>

              {feedback && (
                <div className="rounded-[11px] border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[12px] font-medium text-emerald-700">
                  {feedback}
                </div>
              )}

              <button
                type="submit"
                className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-pill border-none bg-[linear-gradient(150deg,#e31e24,#b91c1c)] text-[13px] font-bold text-white shadow-[0_14px_28px_-14px_rgba(227,30,36,0.75)] transition-all duration-200 hover:brightness-110"
              >
                <Icon name="whatsapp" size={16} />
                Kirim via WhatsApp
              </button>
            </form>
          </div>

          <aside
            data-reveal
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-panel px-5 py-4 text-white shadow-soft"
          >
            <div>
              <strong className="block text-[13.5px] font-bold">Butuh respon lebih cepat?</strong>
              <span className="text-[11.5px] text-white/80">Chat langsung admin via WhatsApp</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink
                href={waLink(
                  waNumber,
                  'Halo EduA Indonesia, saya ingin berkonsultasi mengenai program belajar.',
                )}
                variant="primary"
                size="sm"
              >
                <Icon name="whatsapp" size={15} />
                Chat WhatsApp
              </ButtonLink>
              <ButtonLink
                href={mailLink(
                  kontak.email || 'owner@edua.id',
                  'Konsultasi Program EduA',
                  'Halo EduA Indonesia, saya ingin bertanya tentang program belajar.',
                )}
                variant="outline"
                size="sm"
              >
                <Icon name="mail" size={15} />
                Email
              </ButtonLink>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
