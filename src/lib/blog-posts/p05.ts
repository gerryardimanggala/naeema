import type { MdPost } from ".";

const post: MdPost = {
  slug: "rekap-penjualan-marketplace-dan-toko-offline",
  title: "Rekap Penjualan Shopee, Tokopedia, dan Toko Offline dalam Satu Laporan",
  seoTitle: "Rekap Penjualan Marketplace & Toko Offline Jadi Satu",
  description:
    "Cara menggabungkan catatan penjualan marketplace dan toko offline supaya omzet, stok, dan produk terlaris terlihat dalam satu laporan.",
  published: "2026-12-08",
  keywords: ["laporan penjualan marketplace", "rekap penjualan shopee dan offline", "stok marketplace dan toko", "omzet per channel", "aplikasi kasir online shop"],
  md: `
Banyak toko berjualan di beberapa tempat sekaligus: toko fisik, Shopee, Tokopedia, TikTok Shop, dan sesekali pameran. Masing-masing punya laporan sendiri. Akibatnya, pemilik harus membuka banyak dashboard dan spreadsheet hanya untuk menjawab pertanyaan sederhana: berapa omzet bulan ini, dan produk apa yang paling laku?

## Kenapa perlu satu laporan

- **Stok hanya ada satu.** Barang yang terjual di marketplace dan di toko diambil dari stok yang sama. Kalau dicatat terpisah, stok jadi tidak akurat dan risiko overselling naik.
- **Omzet terlihat utuh.** Anda bisa membandingkan kontribusi setiap channel.
- **Keputusan lebih tepat.** Misalnya, produk yang laris di marketplace tetapi jarang laku di toko bisa diberi perlakuan berbeda.

## Catat sumber penjualan di setiap transaksi

Kuncinya adalah mencatat **sumber penjualan** di setiap nota: toko offline, marketplace (beserta nama marketplace-nya), atau event pameran. Untuk pesanan marketplace, catat juga nomor pesanannya supaya mudah dicocokkan dengan laporan marketplace.

## Alur yang disarankan untuk pesanan marketplace

1. Pesanan masuk di marketplace.
2. Admin mencatat penjualan di aplikasi kasir dengan sumber "Marketplace", nama marketplace, dan nomor pesanan.
3. Stok di gudang otomatis berkurang.
4. Saat dana dicairkan marketplace, catat uang masuk ke rekening.

Langkah 2 bisa dilakukan per pesanan atau dirangkum sekali sehari, tergantung volume. Yang penting stok dan omzet tercatat di hari yang sama.

## Perhatikan potongan marketplace

Harga jual di marketplace tidak sama dengan uang yang diterima. Ada potongan biaya admin, biaya layanan, dan program promo. Untuk laporan keuntungan, catat potongan ini sebagai pengeluaran atau gunakan harga bersih. Bandingkan juga margin per channel: kadang toko offline dan pameran justru lebih menguntungkan walaupun omzetnya lebih kecil.

## Isi laporan gabungan yang berguna

- Omzet per sumber penjualan per bulan.
- Jumlah transaksi dan rata-rata nilai belanja per sumber.
- Produk terlaris secara keseluruhan dan per sumber.
- Tren dari bulan ke bulan.

Laporan ini cukup dilihat seminggu sekali untuk mengambil keputusan stok dan promosi.

## Rekap per sumber di MG-POS

Di [MG-POS](/), setiap penjualan dicatat dengan sumbernya: toko offline, marketplace (lengkap dengan nama marketplace dan nomor pesanan), atau event pameran. Laporan menampilkan omzet per sumber dan produk terlaris, dan data penjualan bisa diunduh untuk diolah lebih lanjut. Catatan: MG-POS saat ini belum tersambung otomatis ke marketplace, jadi pesanan marketplace dicatat oleh admin.

Baca juga: [laporan penjualan harian untuk UMKM](/blog/laporan-penjualan-harian-umkm) dan [membaca produk terlaris untuk restock](/blog/membaca-produk-terlaris-untuk-restock).
`,
};
export default post;
