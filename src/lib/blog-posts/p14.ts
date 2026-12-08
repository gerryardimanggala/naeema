import type { MdPost } from ".";

const post: MdPost = {
  slug: "import-data-produk-dan-stok-dari-excel",
  title: "Cara Import Data Produk dan Stok dari Excel ke Aplikasi Kasir",
  seoTitle: "Cara Import Produk & Stok dari Excel ke Aplikasi Kasir",
  description:
    "Langkah memindahkan data produk, varian, harga, dan stok dari Excel ke aplikasi kasir tanpa mengetik ulang, plus cara merapikan data sebelum import.",
  published: "2026-12-08",
  keywords: ["import produk excel", "import stok excel", "pindah data ke aplikasi kasir", "template stok excel", "upload produk massal"],
  md: `
Banyak toko memulai pencatatan stok di Excel atau Google Sheets. Saat pindah ke aplikasi kasir, mengetik ulang ratusan produk dan varian satu per satu bisa memakan waktu berhari-hari dan rawan salah. Solusinya adalah import dari Excel.

## Langkah 1: Rapikan data di Excel dulu

Sebelum import, pastikan data Anda konsisten:

- **Satu baris untuk satu varian.** Pashmina Hitam dan Pashmina Navy masing-masing satu baris.
- **Nama produk sama persis** untuk semua varian dari produk yang sama. "Pashmina Ceruty" dan "Pashmina ceruty " (dengan spasi) bisa dianggap dua produk berbeda.
- **Nama warna dan ukuran konsisten.** Lihat [cara mencatat stok per warna dan ukuran](/blog/cara-mencatat-stok-toko-hijab-per-warna-dan-ukuran).
- **Harga berupa angka**, tanpa tulisan "Rp" atau titik yang tidak perlu.
- **SKU unik**, atau dikosongkan kalau aplikasi bisa membuatnya otomatis.

## Langkah 2: Gunakan template dari aplikasi

Hampir semua aplikasi kasir menyediakan template Excel dengan kolom yang sudah ditentukan. Unduh template itu, lalu salin data Anda ke kolom yang sesuai. Jangan mengubah judul kolom kecuali aplikasi mengizinkannya.

Kolom yang umum ada: SKU, nama produk, kategori, warna, ukuran, harga, dan jumlah stok.

## Langkah 3: Import produk dulu, baru stok

Urutan yang aman:

1. Import daftar produk dan varian beserta harga.
2. Cek hasilnya di aplikasi, terutama varian yang mirip.
3. Import jumlah stok per lokasi.

Memisahkan dua langkah ini membuat kesalahan lebih mudah ditemukan.

## Langkah 4: Periksa laporan error

Aplikasi yang baik akan menunjukkan baris mana yang bermasalah sebelum data benar-benar disimpan, misalnya SKU ganda atau harga kosong. Perbaiki baris itu di Excel, lalu import ulang.

## Import untuk stok masuk dan stock opname

Import Excel tidak hanya untuk data awal. Anda bisa memakainya untuk:

- **Barang masuk dalam jumlah besar** dari konveksi: jumlah di file ditambahkan ke stok.
- **Stock opname**: stok diganti dengan hasil hitung fisik. Lihat [cara stock opname toko kecil](/blog/cara-stock-opname-toko-kecil).

## Import Excel di MG-POS

[MG-POS](/) menyediakan template Excel untuk produk dan stok. File produk bisa berisi kategori, warna, ukuran, dan harga dalam IDR, MYR, dan SGD, dengan SKU otomatis kalau dikosongkan. Import stok bisa dipakai untuk menambah stok (barang masuk) atau mengganti stok (stock opname) di lokasi tertentu. Sebelum disimpan, MG-POS memeriksa file dan menunjukkan baris yang bermasalah.

[Coba gratis](/daftar) dan pindahkan data Excel Anda dalam hitungan menit.
`,
};
export default post;
