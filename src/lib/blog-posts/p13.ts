import type { MdPost } from ".";

const post: MdPost = {
  slug: "cara-membuat-kode-sku-produk-fashion",
  title: "Cara Membuat Kode SKU Produk Fashion yang Mudah Dibaca",
  seoTitle: "Cara Membuat Kode SKU Produk Fashion & Hijab",
  description:
    "Panduan membuat kode SKU untuk produk hijab, baju, dan aksesori: struktur kode, contoh, kesalahan yang perlu dihindari, dan kapan memakai SKU otomatis.",
  published: "2026-12-08",
  keywords: ["cara membuat SKU", "kode SKU produk", "SKU baju", "SKU hijab", "contoh kode SKU"],
  md: `
SKU (stock keeping unit) adalah kode unik untuk setiap varian barang. Bagi toko fashion yang punya ratusan kombinasi warna dan ukuran, SKU membuat pencarian di kasir lebih cepat, mencegah salah ambil varian, dan memudahkan sinkronisasi dengan marketplace.

## SKU berbeda dengan barcode

Barcode adalah gambar garis yang dibaca mesin pemindai. SKU adalah kode yang Anda buat sendiri dan bisa dibaca manusia. Barcode bisa berisi SKU, tetapi SKU tetap berguna walaupun Anda tidak memakai pemindai.

## Struktur SKU yang disarankan

Gunakan pola **PRODUK-WARNA-UKURAN**, dengan bagian yang singkat dan konsisten:

- **Kode produk**: 3 sampai 5 huruf dari nama produk. Pashmina Ceruty menjadi PSC, Bergo Jersey menjadi BGJ.
- **Kode warna**: 3 sampai 4 huruf. Hitam menjadi HTM, Navy menjadi NVY, Dusty Pink menjadi DPNK.
- **Ukuran**: S, M, L, XL, atau ALLSIZE.

Contoh: PSC-HTM untuk Pashmina Ceruty Hitam (tanpa ukuran), GMS-NVY-L untuk Gamis warna navy ukuran L.

## Aturan yang perlu dipegang

1. **Satu varian, satu SKU.** Jangan memakai SKU yang sama untuk dua varian berbeda.
2. **Jangan mengubah SKU** yang sudah dipakai, karena riwayat penjualan dan stok mengacu ke kode itu.
3. **Hindari spasi dan karakter khusus.** Gunakan huruf kapital, angka, dan tanda hubung.
4. **Jangan masukkan harga atau tanggal** ke dalam SKU, karena keduanya bisa berubah.
5. **Simpan daftar kode warna** supaya semua orang memakai singkatan yang sama.

## Kalau ada dua produk dengan singkatan sama

Misalnya Pashmina Silk dan Pashmina Spandek sama-sama bisa disingkat PSS. Tambahkan huruf pembeda (PSSL dan PSSP) atau angka di belakangnya. Yang penting, setiap kode tetap unik.

## Menyamakan SKU dengan marketplace

Kalau toko Anda juga berjualan di marketplace, gunakan SKU yang sama di kolom SKU penjual di setiap marketplace. Dengan begitu, pesanan marketplace mudah dicocokkan dengan stok di gudang. Baca [rekap penjualan marketplace dan toko offline](/blog/rekap-penjualan-marketplace-dan-toko-offline).

## Kapan memakai SKU otomatis

Membuat SKU manual untuk ratusan varian melelahkan. Banyak aplikasi kasir bisa membuat SKU otomatis dari nama produk, warna, dan ukuran. Pilihan ini cocok kalau Anda baru mulai dan belum punya sistem kode. Kalau sudah punya kode dari supplier atau marketplace, pakai kode itu supaya konsisten.

## SKU di MG-POS

[MG-POS](/) membuat SKU otomatis untuk setiap varian dari kode produk, warna, dan ukuran, misalnya PSC-SPIN-M, dan menambahkan angka di belakang kalau kodenya sudah dipakai. SKU juga bisa diisi sendiri, termasuk lewat [import Excel](/blog/import-data-produk-dan-stok-dari-excel). Di kasir, produk bisa dicari dengan nama atau SKU.

Baca juga: [cara mencatat stok toko hijab per warna dan ukuran](/blog/cara-mencatat-stok-toko-hijab-per-warna-dan-ukuran).
`,
};
export default post;
