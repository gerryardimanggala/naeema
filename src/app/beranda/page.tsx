// Halaman depan MG-POS (mgpos.id). Pengunjung yang belum masuk melihat halaman ini di "/" (lihat middleware.ts);
// yang sudah masuk tetap langsung ke ringkasan toko, dan bisa membuka halaman ini di /beranda.
import type { Metadata } from "next";
import Link from "next/link";
import { MgPosLogo } from "@/components/brand";
import LangSwitch from "@/components/LangSwitch";
import { getLang, getT } from "@/lib/i18n";
import type { T } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/money";
import { getPlatformSettings, getSubSettings } from "@/lib/platform";
import { getCurrentUser } from "@/lib/session";
import { yearlySaving } from "@/lib/subscription";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { absolute: t("MG-POS: kasir, stok, dan kas untuk toko") },
    description: t("Aplikasi kasir untuk toko yang jualan di toko offline, marketplace, dan pameran. Multi mata uang, stok per lokasi, dan laporan siapa memegang uang berapa."),
  };
}

const FEATURES: { icon: string; title: string; text: string }[] = [
  { icon: "🧾", title: "Kasir cepat di HP atau tablet", text: "Cari produk, pilih varian, terima tunai, transfer, atau QR. Tidak perlu pasang aplikasi, cukup buka di browser." },
  { icon: "💱", title: "Multi mata uang", text: "Jualan dalam Rupiah, Ringgit Malaysia, atau Dolar Singapura. Kurs dikunci di setiap nota, laporan tetap disetarakan ke Rupiah." },
  { icon: "🛍️", title: "Penjualan per sumber", text: "Pisahkan penjualan toko offline, marketplace, dan setiap event atau pameran lengkap dengan tanggalnya." },
  { icon: "👛", title: "Posisi uang per orang", text: "Tahu persis berapa uang yang dipegang setiap orang dan rekening. Setoran baru dihitung setelah dikonfirmasi penerimanya." },
  { icon: "📦", title: "Stok per lokasi", text: "Stok gudang, toko, dan stand pameran tercatat terpisah. Pindah stok, stok masuk, dan penyesuaian ada riwayatnya." },
  { icon: "📊", title: "Laporan event dan bulanan", text: "Lihat omzet per event, per sumber penjualan, dan produk terlaris tanpa rekap manual di spreadsheet." },
  { icon: "🖨️", title: "Struk thermal dengan logo", text: "Cetak struk 58 mm lewat printer Bluetooth, lengkap dengan logo dan nama toko Anda." },
  { icon: "📱", title: "QR pembayaran", text: "Tampilkan QRIS atau QR bank toko di layar kasir supaya pembeli bisa langsung bayar." },
  { icon: "💸", title: "Pengeluaran operasional", text: "Catat biaya sewa stand, transport, dan lainnya dari dompet yang memang mengeluarkan uangnya." },
  { icon: "👥", title: "Tim dengan PIN dan peran", text: "Pemilik, admin, dan staf masuk dengan PIN masing-masing. Staf hanya melihat yang perlu untuk berjualan." },
];

const STEPS = [
  { title: "Daftarkan toko", text: "Isi nama toko, logo, dan PIN pemilik. Langsung bisa dipakai." },
  { title: "Masukkan produk dan tim", text: "Tambah produk beserta varian, harga, dan stok awal, lalu buat akun untuk staf." },
  { title: "Mulai berjualan", text: "Pakai kasir di toko, saat pameran, atau untuk mencatat pesanan marketplace." },
];

const INCLUDED = [
  "Semua fitur, tanpa batasan paket",
  "Multi mata uang IDR, MYR, SGD",
  "Pengguna dan lokasi stok tanpa batas",
  "Event dan pameran tanpa batas",
  "Struk thermal dan QR pembayaran",
  "Tampilan Bahasa Indonesia dan Inggris",
];

const FAQ = [
  { q: "Perlu pasang aplikasi?", a: "Tidak. MG-POS berjalan di browser HP, tablet, atau laptop. Anda juga bisa menambahkannya ke layar utama HP supaya terasa seperti aplikasi." },
  { q: "Bisa dipakai saat pameran di luar negeri?", a: "Bisa. Pilih mata uang saat membuat event, isi kurs, dan semua penjualan di event itu tercatat dalam mata uang tersebut beserta nilai Rupiahnya." },
  { q: "Bagaimana cara membayar langganan?", a: "Setelah masa coba, bayar lewat transfer sesuai petunjuk di halaman Langganan. Masa aktif diperpanjang setelah pembayaran dikonfirmasi." },
  { q: "Apakah data toko saya aman?", a: "Data setiap toko terpisah dan hanya bisa dilihat timnya sendiri. Kalau langganan habis, data tetap tersimpan dan bisa dipakai lagi setelah diperpanjang." },
  { q: "Perlu internet?", a: "Ya, MG-POS butuh koneksi internet. Koneksi data HP sudah cukup." },
];

export default async function Beranda() {
  const [t, lang, user, sub, platform] = await Promise.all([getT(), getLang(), getCurrentUser(), getSubSettings(), getPlatformSettings()]);
  const canSignup = platform.mode !== "CLOSED";
  const saving = yearlySaving(sub);
  const trial = sub.trialDays > 0 ? t("Coba gratis {n} hari", { n: sub.trialDays }) : t("Daftar sekarang");
  const primary = user
    ? { href: "/", label: t("Buka toko {name}", { name: user.business.name }) }
    : canSignup
      ? { href: "/daftar", label: trial }
      : { href: "/login", label: t("Masuk") };

  return (
    <div className="bg-[#f6f5f3]">
      <header className="sticky top-0 z-10 border-b border-neutral-200/70 bg-[#f6f5f3]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link href="/" aria-label="MG-POS" className="mr-auto">
            <MgPosLogo size={30} withName />
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-neutral-600 md:flex">
            <a href="#fitur" className="hover:text-neutral-900">{t("Fitur")}</a>
            <a href="#harga" className="hover:text-neutral-900">{t("Harga|menu")}</a>
            <a href="#tanya" className="hover:text-neutral-900">{t("Tanya jawab")}</a>
          </nav>
          <LangSwitch lang={lang} className="shrink-0" />
          {user ? (
            <Link href="/" className="btn shrink-0">{t("Buka aplikasi")}</Link>
          ) : (
            <Link href="/login" className="btn shrink-0">{t("Masuk")}</Link>
          )}
        </div>
      </header>

      <main>
        {/* Pembuka */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 md:grid-cols-2 md:pt-20">
          <div>
            <p className="mb-4 inline-block rounded-full bg-white px-3 py-1 text-xs font-medium text-neutral-600 ring-1 ring-neutral-200">
              {t("Kasir · Stok · Kas · Laporan")}
            </p>
            <h1 className="text-4xl font-black leading-[1.1] tracking-tight text-neutral-900 sm:text-5xl">
              {t("Semua penjualan toko Anda, di mana pun berjualan.")}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-neutral-600">
              {t("MG-POS mencatat penjualan dari toko offline, marketplace, dan pameran di dalam maupun luar negeri dalam satu aplikasi. Stok selalu sesuai, dan Anda tahu siapa memegang uang berapa.")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={primary.href} className="btn px-6 py-3 text-base">{primary.label}</Link>
              <a href="#harga" className="btn-secondary px-6 py-3 text-base">{t("Lihat harga")}</a>
            </div>
            {!user && canSignup && sub.trialDays > 0 && (
              <p className="mt-3 text-sm text-neutral-500">{t("Tanpa kartu kredit. Bayar setelah masa coba kalau cocok.")}</p>
            )}
          </div>
          <HeroMock t={t} />
        </section>

        {/* Fitur */}
        <section id="fitur" className="scroll-mt-16 border-y border-neutral-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-3xl font-black tracking-tight">{t("Dibuat untuk toko yang jualan di banyak tempat")}</h2>
            <p className="mt-2 max-w-2xl text-neutral-600">
              {t("Dari stand pameran di Kuala Lumpur sampai pesanan marketplace, semuanya masuk ke satu catatan yang sama.")}
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="rounded-xl border border-neutral-200 p-5">
                  <div className="mb-3 text-2xl" aria-hidden>{f.icon}</div>
                  <h3 className="font-semibold">{t(f.title)}</h3>
                  <p className="mt-1 text-sm text-neutral-600">{t(f.text)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Cara mulai */}
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-black tracking-tight">{t("Mulai dalam 10 menit")}</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="card p-5">
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-sm font-bold text-white">{i + 1}</div>
                <h3 className="font-semibold">{t(s.title)}</h3>
                <p className="mt-1 text-sm text-neutral-600">{t(s.text)}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Harga */}
        <section id="harga" className="scroll-mt-16 border-y border-neutral-200 bg-white py-16">
          <div className="mx-auto max-w-4xl px-4">
            <div className="text-center">
              <h2 className="text-3xl font-black tracking-tight">{t("Satu paket, semua fitur")}</h2>
              <p className="mt-2 text-neutral-600">{t("Tidak ada paket bertingkat. Multi mata uang sudah termasuk.")}</p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              <PriceCard
                name={t("Bulanan")}
                price={formatMoney(sub.priceMonthly, "IDR")}
                per={t("/bulan")}
                note={t("Fleksibel, bayar tiap bulan.")}
                cta={primary}
              />
              {sub.priceYearly > 0 && (
                <PriceCard
                  name={t("Tahunan")}
                  price={formatMoney(sub.priceYearly, "IDR")}
                  per={t("/tahun")}
                  note={saving > 0 ? t("Hemat {amount} dibanding bayar bulanan.", { amount: formatMoney(saving, "IDR") }) : t("Bayar sekali untuk setahun.")}
                  badge={saving > 0 ? t("Paling hemat") : undefined}
                  cta={primary}
                  dark
                />
              )}
            </div>
            <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50 p-5">
              <div className="mb-3 text-sm font-semibold">{t("Sudah termasuk")}</div>
              <ul className="grid gap-2 text-sm text-neutral-700 sm:grid-cols-2">
                {INCLUDED.map((x) => (
                  <li key={x} className="flex gap-2">
                    <span className="text-green-700" aria-hidden>✓</span>
                    {t(x)}
                  </li>
                ))}
              </ul>
            </div>
            {sub.trialDays > 0 && (
              <p className="mt-4 text-center text-sm text-neutral-500">
                {t("Toko baru gratis {n} hari. Pengingat muncul 7 hari sebelum masa aktif habis.", { n: sub.trialDays })}
              </p>
            )}
          </div>
        </section>

        {/* Tanya jawab */}
        <section id="tanya" className="mx-auto max-w-3xl scroll-mt-16 px-4 py-16">
          <h2 className="text-3xl font-black tracking-tight">{t("Tanya jawab")}</h2>
          <div className="mt-6 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
            {FAQ.map((f) => (
              <details key={f.q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {t(f.q)}
                  <span className="text-neutral-400 transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-2 text-sm text-neutral-600">{t(f.a)}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Penutup */}
        <section className="px-4 pb-20">
          <div className="mx-auto max-w-6xl rounded-2xl bg-neutral-900 px-6 py-12 text-center text-white">
            <h2 className="text-3xl font-black tracking-tight">{t("Siap merapikan penjualan toko Anda?")}</h2>
            <p className="mx-auto mt-2 max-w-xl text-neutral-300">
              {t("Mulai dari satu kasir, tambah tim dan lokasi kapan saja.")}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={primary.href} className="inline-flex items-center rounded-lg bg-white px-6 py-3 font-medium text-neutral-900 hover:bg-neutral-200">
                {primary.label}
              </Link>
              {!user && primary.href !== "/login" && (
                <Link href="/login" className="inline-flex items-center rounded-lg border border-neutral-600 px-6 py-3 font-medium hover:bg-neutral-800">
                  {t("Sudah punya akun? Masuk")}
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-200 py-8 text-sm text-neutral-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4">
          <MgPosLogo size={20} withName className="mr-auto opacity-70" />
          <Link href="/login" className="hover:text-neutral-900">{t("Masuk toko")}</Link>
          {canSignup && <Link href="/daftar" className="hover:text-neutral-900">{t("Daftar|aksi")}</Link>}
          <span>© {new Date().getFullYear()} MG-POS</span>
        </div>
      </footer>
    </div>
  );
}

function PriceCard(p: { name: string; price: string; per: string; note: string; badge?: string; cta: { href: string; label: string }; dark?: boolean }) {
  return (
    <div className={`relative flex flex-col rounded-2xl p-6 ${p.dark ? "bg-neutral-900 text-white" : "border border-neutral-200 bg-white"}`}>
      {p.badge && <span className="absolute right-5 top-5 rounded-full bg-green-500 px-2.5 py-0.5 text-xs font-semibold text-white">{p.badge}</span>}
      <div className={`text-sm font-semibold ${p.dark ? "text-neutral-300" : "text-neutral-600"}`}>{p.name}</div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-4xl font-black tracking-tight tabular-nums">{p.price}</span>
        <span className={p.dark ? "text-neutral-400" : "text-neutral-500"}>{p.per}</span>
      </div>
      <p className={`mt-2 text-sm ${p.dark ? "text-neutral-300" : "text-neutral-600"}`}>{p.note}</p>
      <Link
        href={p.cta.href}
        className={`mt-6 inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium ${p.dark ? "bg-white text-neutral-900 hover:bg-neutral-200" : "bg-neutral-900 text-white hover:bg-neutral-700"}`}
      >
        {p.cta.label}
      </Link>
    </div>
  );
}

/** Gambaran layar ringkasan toko (contoh data, bukan data asli). */
function HeroMock({ t }: { t: T }) {
  const rows: [string, string, string, string][] = [
    ["Sari", t("Pameran KL"), "RM 4.820,00", "Rp 17.593.000"],
    ["Dewi", t("Toko offline"), "Rp 6.250.000", ""],
    ["Rina", t("Pameran SG"), "S$ 1.140,00", "Rp 13.452.000"],
    ["BCA", t("Rekening"), "Rp 48.900.000", ""],
  ];
  return (
    <div className="relative" aria-hidden>
      <div className="absolute -inset-4 -z-0 rounded-3xl bg-gradient-to-br from-amber-100 via-rose-50 to-sky-100" />
      <div className="relative rounded-2xl border border-neutral-200 bg-white p-4 shadow-xl">
        <div className="mb-4 grid grid-cols-3 gap-2">
          {[
            [t("Hari ini"), "Rp 12,4 jt"],
            [t("Bulan ini"), "Rp 186 jt"],
            [t("Menunggu"), t("{n} setoran", { n: 2 })],
          ].map(([l, v]) => (
            <div key={l} className="rounded-lg bg-neutral-50 p-2.5">
              <div className="text-[11px] text-neutral-500">{l}</div>
              <div className="text-sm font-bold tabular-nums">{v}</div>
            </div>
          ))}
        </div>
        <div className="mb-2 text-xs font-semibold text-neutral-700">{t("Posisi uang per orang / rekening")}</div>
        <table className="w-full text-xs">
          <tbody>
            {rows.map(([who, where, bal, idr]) => (
              <tr key={who} className="border-t border-neutral-100">
                <td className="py-2 pr-2">
                  <div className="font-medium">{who}</div>
                  <div className="text-[11px] text-neutral-500">{where}</div>
                </td>
                <td className="py-2 text-right font-semibold tabular-nums">{bal}</td>
                <td className="hidden py-2 pl-3 text-right tabular-nums text-neutral-500 sm:table-cell">{idr && `≈ ${idr}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
