import type { MdPost } from ".";

const post: MdPost = {
  slug: "membaca-produk-terlaris-untuk-restock",
  title: "Membaca Data Produk Terlaris untuk Menentukan Restock yang Tepat",
  seoTitle: "Cara Membaca Produk Terlaris untuk Restock",
  description:
    "Cara memakai data penjualan dan produk terlaris untuk menentukan varian yang perlu diproduksi ulang, berapa jumlahnya, dan barang yang sebaiknya dihabiskan.",
  published: "2026-12-08",
  keywords: ["produk terlaris", "kapan restock", "menentukan jumlah restock", "analisis penjualan toko", "perputaran stok"],
  md: `
Restock berdasarkan perasaan sering berakhir dengan dua masalah sekaligus: varian favorit habis di saat ramai, sementara gudang penuh barang yang tidak laku. Data penjualan bisa membantu Anda memutuskan dengan lebih tepat.

## Lihat per varian, bukan per produk

"Pashmina Ceruty laris" belum cukup untuk memutuskan produksi. Yang perlu diketahui adalah warna dan ukuran mana yang laris. Bisa jadi warna hitam dan mocca menyumbang 60% penjualan, sementara lima warna lain hanya sisanya. Karena itu stok harus [dicatat per varian](/blog/cara-mencatat-stok-toko-hijab-per-warna-dan-ukuran).

## Hitung kecepatan terjual

Untuk setiap varian, hitung rata-rata terjual per minggu dalam satu sampai tiga bulan terakhir. Lalu hitung berapa minggu lagi stok akan habis:

**Sisa minggu = Stok saat ini / Rata-rata terjual per minggu**

Kalau waktu produksi atau pengiriman dari supplier tiga minggu, varian dengan sisa kurang dari empat minggu sudah harus dipesan sekarang.

## Tentukan jumlah restock

Rumus sederhana:

**Jumlah restock = (Rata-rata terjual per minggu x Jumlah minggu yang ingin dicakup) - Stok saat ini**

Misalnya Pashmina Hitam terjual rata-rata 25 per minggu, Anda ingin stok cukup untuk 8 minggu, dan stok saat ini 40. Maka restock: (25 x 8) - 40 = 160 pcs.

Sesuaikan untuk musim. Menjelang Ramadan dan Lebaran, penjualan hijab dan mukena bisa naik berkali lipat. Lihat [persiapan kasir dan stok bazar Ramadan](/blog/persiapan-kasir-dan-stok-bazar-ramadan).

## Perhatikan juga produk yang lambat

Data yang sama menunjukkan varian yang jarang terjual. Untuk barang seperti ini:

- Jangan diproduksi ulang dulu.
- Bawa ke pameran atau bazar, di mana pembeli sering mencari variasi berbeda.
- Buat promo bundling dengan produk laris.
- Pertimbangkan diskon cuci gudang sebelum modelnya ketinggalan tren.

## Bandingkan per sumber penjualan

Produk yang laris di marketplace belum tentu laris di pameran luar negeri, dan sebaliknya. Lihat produk terlaris per sumber atau per event sebelum memutuskan barang apa yang dibawa ke pameran berikutnya.

## Produk terlaris di MG-POS

[MG-POS](/) menampilkan produk terlaris di laporan, termasuk per event pameran, berdasarkan data penjualan per varian. Dikombinasikan dengan stok per lokasi, Anda bisa melihat varian mana yang perlu segera diproduksi ulang dan di lokasi mana stoknya menipis.

Baca juga: [laporan penjualan harian untuk UMKM](/blog/laporan-penjualan-harian-umkm).
`,
};
export default post;
