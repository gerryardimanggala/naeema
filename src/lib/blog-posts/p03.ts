import type { MdPost } from ".";

const post: MdPost = {
  slug: "stok-per-lokasi-gudang-toko-dan-stand-pameran",
  title: "Stok Gudang, Toko, dan Stand Pameran: Cara Memisahkan Stok per Lokasi",
  seoTitle: "Cara Memisahkan Stok Gudang, Toko & Stand Pameran",
  description:
    "Kenapa stok perlu dipisah per lokasi, cara mencatat pindah stok dari gudang ke toko atau stand pameran, dan cara menghitung sisa barang setelah acara.",
  published: "2026-12-08",
  keywords: ["stok per lokasi", "stok gudang dan toko", "pindah stok", "aplikasi stok multi gudang", "stok stand pameran"],
  md: `
Banyak usaha kecil mencatat stok sebagai satu angka total. Selama barang hanya ada di satu tempat, cara ini masih aman. Begitu Anda punya gudang, toko, dan sesekali stand pameran, satu angka total jadi menyesatkan. Stok di sistem bilang ada 15, tetapi semuanya sedang di stand pameran, sementara pembeli di toko menunggu.

## Kenapa stok harus dipisah per lokasi

- **Kasir tahu barang benar-benar ada.** Kasir di toko hanya melihat stok yang ada di toko.
- **Pameran bisa dihitung terpisah.** Barang yang dibawa ke stand, yang terjual, dan yang dibawa pulang bisa dicocokkan.
- **Selisih lebih mudah dilacak.** Kalau ada barang hilang, Anda tahu di lokasi mana terjadinya.
- **Restock lebih tepat.** Anda tahu kapan toko perlu dikirimi barang dari gudang.

## Lokasi apa saja yang perlu dibuat

Buat lokasi sesuai tempat fisik barang berada. Contoh untuk usaha fashion:

- Gudang utama.
- Toko offline.
- Stand pameran (satu lokasi untuk setiap pameran yang sedang berjalan, atau satu lokasi "Stand" yang dipakai bergantian).

Pesanan marketplace biasanya dikirim dari gudang, jadi penjualan marketplace mengurangi stok gudang.

## Mencatat pindah stok

Setiap kali barang dipindah, catat sebagai **pindah stok**: dari lokasi mana, ke lokasi mana, varian apa, dan berapa jumlahnya. Pindah stok tidak mengubah total stok usaha, hanya memindahkan angka dari satu lokasi ke lokasi lain.

Contoh: sebelum pameran, Anda memindahkan 20 Pashmina Hitam dari gudang ke stand. Stok gudang berkurang 20, stok stand bertambah 20. Selama pameran, setiap penjualan mengurangi stok stand.

## Setelah pameran selesai

1. Hitung sisa barang di stand per varian.
2. Bandingkan dengan stok stand di catatan. Kalau ada selisih, catat penyesuaian beserta alasannya.
3. Pindahkan sisa barang kembali ke gudang atau langsung ke toko.
4. Pastikan stok stand kembali nol.

Langkah terakhir penting supaya pameran berikutnya dimulai dari angka yang bersih.

## Kesalahan yang sering terjadi

- Barang dipindah fisik tetapi lupa dicatat, sehingga kasir menjual barang yang tidak ada di lokasinya.
- Barang retur dari pembeli dikembalikan ke rak tanpa dicatat sebagai stok masuk.
- Barang rusak dibuang tanpa penyesuaian stok.

Biasakan aturan sederhana: tidak ada barang yang berpindah tempat tanpa catatan.

## Stok per lokasi di MG-POS

[MG-POS](/) mencatat stok per varian di setiap lokasi: gudang, toko, dan stand pameran. Setiap event pameran punya lokasi stand sendiri, kasir memilih lokasi tempat ia berjualan, dan pindah stok, stok masuk, serta penyesuaian semuanya ada riwayatnya. Jumlah lokasi tidak dibatasi.

Baca juga: [cara mencatat stok toko hijab per warna dan ukuran](/blog/cara-mencatat-stok-toko-hijab-per-warna-dan-ukuran) dan [cara stock opname toko kecil](/blog/cara-stock-opname-toko-kecil).
`,
};
export default post;
