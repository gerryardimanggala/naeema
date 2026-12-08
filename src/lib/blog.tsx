// Artikel blog MG-POS (mgpos.id/blog). Tujuannya membantu calon pelanggan menemukan MG-POS lewat Google.
// Tambah artikel baru: tambahkan objek di POSTS (slug unik, tanggal format YYYY-MM-DD). Otomatis masuk sitemap.
import Link from "next/link";
import type { ReactNode } from "react";
import { MD_POSTS, type MdPost } from "./blog-posts";

export type Post = {
  slug: string;
  /** Judul di halaman (H1). */
  title: string;
  /** Judul untuk tab browser dan hasil Google (maks. ~60 karakter). */
  seoTitle: string;
  /** Deskripsi untuk hasil Google (maks. ~155 karakter). */
  description: string;
  published: string;
  updated: string;
  keywords: string[];
  body: ReactNode;
};

const H2 = ({ children }: { children: ReactNode }) => <h2 className="mt-10 text-2xl font-black tracking-tight">{children}</h2>;
const P = ({ children }: { children: ReactNode }) => <p className="mt-4 leading-relaxed text-neutral-700">{children}</p>;
const UL = ({ children }: { children: ReactNode }) => <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-neutral-700">{children}</ul>;
const OL = ({ children }: { children: ReactNode }) => <ol className="mt-4 list-decimal space-y-2 pl-6 leading-relaxed text-neutral-700">{children}</ol>;
const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="font-medium text-neutral-900 underline underline-offset-2 hover:text-neutral-600">{children}</Link>
);

export const POSTS: Post[] = [
  {
    slug: "cara-mencatat-penjualan-saat-pameran-dan-bazar",
    title: "Cara Mencatat Penjualan Saat Pameran dan Bazar (Termasuk di Malaysia dan Singapura)",
    seoTitle: "Cara Mencatat Penjualan Saat Pameran & Bazar",
    description:
      "Panduan mencatat penjualan, stok, dan uang tunai saat ikut pameran atau bazar, termasuk pameran di luar negeri dengan Ringgit dan Dolar Singapura.",
    published: "2026-12-08",
    updated: "2026-12-08",
    keywords: ["aplikasi kasir pameran", "kasir bazar", "cara mencatat penjualan pameran", "kasir multi mata uang", "stok pameran"],
    body: (
      <>
        <P>
          Ikut pameran atau bazar bisa menaikkan omzet dalam beberapa hari saja. Masalahnya sering muncul setelah acara selesai:
          catatan penjualan tersebar di buku tulis, chat WhatsApp, dan ingatan penjaga stand. Stok yang dibawa pulang tidak cocok
          dengan yang terjual, dan uang tunai ada di tangan beberapa orang sekaligus. Kalau pamerannya di Malaysia atau Singapura,
          ditambah lagi urusan kurs Ringgit dan Dolar Singapura.
        </P>
        <P>Berikut cara mencatat penjualan pameran yang rapi, dari persiapan sampai laporan akhir.</P>

        <H2>1. Siapkan daftar produk dan stok yang dibawa</H2>
        <P>
          Sebelum berangkat, catat setiap produk yang dibawa ke stand beserta variannya (warna, ukuran) dan jumlahnya. Jangan hanya
          menulis &quot;20 pcs hijab&quot;, tapi pecah per varian, misalnya &quot;Pashmina Hitam 8, Pashmina Mocca 12&quot;. Tanpa
          rincian ini, Anda tidak bisa tahu varian mana yang laris dan mana yang hilang.
        </P>
        <P>
          Cara paling aman adalah memindahkan stok dari gudang ke lokasi khusus bernama stand pameran. Dengan begitu stok gudang
          tidak ikut berkurang saat ada penjualan di pameran, dan sisa barang bisa dihitung ulang saat pulang.
        </P>

        <H2>2. Buat satu &quot;event&quot; untuk setiap pameran</H2>
        <P>
          Setiap pameran sebaiknya punya catatan sendiri: nama acara, kota, tanggal mulai dan selesai, serta mata uang yang dipakai.
          Dengan begitu Anda bisa membandingkan, misalnya, omzet bazar Ramadan di Jakarta dengan pameran muslim fair di Kuala Lumpur,
          lalu memutuskan pameran mana yang layak diikuti lagi tahun depan.
        </P>

        <H2>3. Catat setiap transaksi saat itu juga</H2>
        <P>
          Saat stand ramai, penjaga stand cenderung menunda pencatatan &quot;nanti saja setelah sepi&quot;. Di sinilah selisih biasanya
          terjadi. Gunakan kasir di HP supaya satu transaksi selesai dalam beberapa detik: pilih produk, pilih varian, terima
          pembayaran, selesai. Kalau perlu, cetak struk dengan printer thermal Bluetooth kecil supaya pembeli juga punya bukti.
        </P>
        <P>Catat juga cara bayarnya, karena tunai, transfer, dan QRIS akan masuk ke tempat yang berbeda:</P>
        <UL>
          <li><strong>Tunai</strong> masuk ke dompet penjaga stand yang menerimanya.</li>
          <li><strong>Transfer</strong> masuk ke rekening tertentu.</li>
          <li><strong>QRIS atau QR bank</strong> masuk ke rekening merchant toko.</li>
        </UL>

        <H2>4. Pameran di luar negeri: catat dalam mata uang setempat</H2>
        <P>
          Di pameran Malaysia atau Singapura, pembeli membayar dalam Ringgit (MYR) atau Dolar Singapura (SGD). Jangan mengonversi ke
          Rupiah di kepala saat transaksi. Catat harga dan pembayaran dalam mata uang setempat, lalu kunci kurs di setiap nota. Kurs
          yang dikunci membuat laporan tetap konsisten walaupun kurs bergerak selama acara.
        </P>
        <P>
          Setelah acara, laporan bisa menampilkan dua angka sekaligus: total dalam MYR atau SGD (sesuai uang tunai yang benar-benar
          dipegang) dan nilai setaranya dalam Rupiah (untuk laporan keuangan usaha).
        </P>

        <H2>5. Catat pengeluaran stand dari dompet yang membayarnya</H2>
        <P>
          Sewa stand, transport, makan tim, plastik, dan biaya lain sebaiknya dicatat sebagai pengeluaran event, dari dompet orang
          yang mengeluarkan uangnya. Dengan begitu saldo tunai setiap orang tetap cocok, dan Anda bisa menghitung keuntungan
          bersih per pameran, bukan hanya omzetnya.
        </P>

        <H2>6. Pastikan tahu siapa memegang uang berapa</H2>
        <P>
          Ini masalah paling umum pada usaha yang berjualan di banyak tempat: uang hasil penjualan tersebar di beberapa orang.
          Buat catatan saldo per orang dan per mata uang, misalnya &quot;Sari memegang RM 4.820&quot; dan &quot;Rina memegang S$ 1.140&quot;.
          Saat uang disetor ke rekening usaha, setoran baru dianggap selesai setelah penerimanya mengonfirmasi. Cara ini mencegah
          uang &quot;menggantung&quot; tanpa jejak.
        </P>

        <H2>7. Tutup event dengan hitung ulang stok dan laporan</H2>
        <OL>
          <li>Hitung sisa barang di stand, bandingkan dengan stok tercatat, dan catat penyesuaian kalau ada selisih.</li>
          <li>Pindahkan sisa stok kembali ke gudang atau toko.</li>
          <li>Setorkan uang tunai dan pastikan setiap setoran sudah dikonfirmasi.</li>
          <li>Lihat laporan event: omzet, produk terlaris, dan pengeluaran.</li>
        </OL>

        <H2>Pakai aplikasi kasir yang dibuat untuk pameran</H2>
        <P>
          Semua langkah di atas bisa dilakukan dengan buku dan spreadsheet, tetapi mudah terlewat saat stand sedang ramai.
          <A href="/">MG-POS</A> adalah aplikasi kasir online yang dibuat untuk toko yang berjualan di toko offline, marketplace, dan
          pameran. Fitur yang paling terasa saat pameran:
        </P>
        <UL>
          <li>Event pameran dengan tanggal dan mata uang sendiri (IDR, MYR, SGD), kurs dikunci di setiap nota.</li>
          <li>Stok per lokasi: gudang, toko, dan stand pameran terpisah, lengkap dengan riwayat pindah stok.</li>
          <li>Posisi uang per orang dan per rekening, dengan setoran yang harus dikonfirmasi penerima.</li>
          <li>Pengeluaran operasional per event dan struk thermal 58 mm dengan logo toko.</li>
          <li>Berjalan di browser HP, tanpa pasang aplikasi.</li>
        </UL>
        <P>
          Anda bisa <A href="/daftar">mencoba MG-POS gratis</A> sebelum pameran berikutnya, atau <A href="/#harga">lihat harganya</A> dulu.
        </P>
      </>
    ),
  },
];

/**
 * Markdown sederhana untuk artikel: "## Judul", "### Subjudul", paragraf, daftar "- " dan "1. ",
 * **tebal**, dan [teks](/link). Baris kosong memisahkan blok.
 */
export function renderMd(md: string): ReactNode {
  const blocks = md.trim().split(/\n\s*\n/);
  return blocks.map((b, i) => {
    const lines = b.trim().split("\n").map((l) => l.trim());
    if (lines[0].startsWith("### ")) return <h3 key={i} className="mt-8 text-xl font-bold tracking-tight">{inline(lines[0].slice(4))}</h3>;
    if (lines[0].startsWith("## ")) return <H2 key={i}>{inline(lines[0].slice(3))}</H2>;
    if (lines.every((l) => l.startsWith("- "))) return <UL key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</UL>;
    if (lines.every((l) => /^\d+\. /.test(l))) return <OL key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>)}</OL>;
    return <P key={i}>{inline(lines.join(" "))}</P>;
  });
}

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  for (let m; (m = re.exec(text)); ) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(m[1] ? <strong key={m.index}>{m[1]}</strong> : <A key={m.index} href={m[3]}>{m[2]}</A>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function fromMd(p: MdPost): Post {
  return { ...p, updated: p.updated ?? p.published, body: renderMd(p.md) };
}

POSTS.push(...MD_POSTS.map(fromMd));

export function getPost(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}

/** Tanggal dalam format Indonesia, mis. 8 Desember 2026. */
export function fmtPostDate(d: string) {
  return new Date(`${d}T00:00:00+07:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
}
