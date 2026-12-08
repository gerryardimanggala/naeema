import type { MdPost } from ".";

const post: MdPost = {
  slug: "cara-rekap-setoran-kasir-uang-dipegang-banyak-orang",
  title: "Uang Penjualan Dipegang Banyak Orang? Cara Rekap Setoran Kasir yang Rapi",
  seoTitle: "Cara Rekap Setoran Kasir & Uang yang Dipegang Karyawan",
  description:
    "Cara mengetahui siapa memegang uang berapa, mencatat setoran dari kasir ke rekening usaha, dan mencegah uang penjualan menggantung tanpa jejak.",
  published: "2026-12-08",
  keywords: ["rekap setoran kasir", "uang dipegang karyawan", "laporan kas per orang", "setoran penjualan", "kontrol uang tunai toko"],
  md: `
Di usaha yang berjualan di banyak tempat, uang hasil penjualan hampir selalu tersebar. Penjaga toko memegang uang tunai hari ini, tim pameran memegang Ringgit dari Kuala Lumpur, admin marketplace menunggu pencairan saldo, dan sebagian sudah ditransfer ke rekening pemilik. Ketika ditanya "uang kita sekarang ada di mana saja?", jawabannya sering butuh waktu berhari-hari.

Masalah ini bisa diselesaikan dengan satu konsep sederhana: **dompet per orang**.

## Konsep dompet per orang dan per rekening

Setiap orang yang menerima uang punya "dompet" di catatan, begitu juga setiap rekening bank dan akun pembayaran. Aturannya:

- Penjualan tunai menambah dompet kasir yang menerimanya.
- Penjualan transfer atau QRIS menambah saldo rekening yang menerimanya.
- Setoran memindahkan uang dari dompet kasir ke rekening usaha.
- Pengeluaran mengurangi dompet orang yang membayarnya.

Dengan aturan ini, kapan pun Anda bisa melihat daftar seperti: Sari memegang Rp 2.450.000, Dewi memegang RM 820, rekening BCA Rp 48.900.000.

## Setoran harus dikonfirmasi penerimanya

Kesalahan yang sering terjadi: kasir mencatat "sudah setor", tetapi uangnya belum masuk atau jumlahnya berbeda. Solusinya, setoran baru dianggap selesai setelah dikonfirmasi oleh orang yang menerima, misalnya pemilik atau admin keuangan.

Selama belum dikonfirmasi, uang masih dihitung di dompet kasir. Kalau jumlah yang diterima berbeda, setoran bisa ditolak dan diperbaiki. Tidak ada uang yang "menggantung" tanpa pemilik.

## Rutinitas harian yang disarankan

1. Di akhir shift, kasir menghitung uang tunai di laci.
2. Bandingkan dengan saldo dompet kasir di catatan.
3. Kalau ada selisih, catat sebagai penyesuaian beserta alasannya, jangan ditutupi.
4. Setor ke rekening usaha atau ke pemilik, lalu catat setorannya.
5. Penerima mengonfirmasi setoran setelah uang diterima.

Untuk pameran, rutinitas yang sama dilakukan setiap malam selama acara.

## Pisahkan per mata uang

Kalau berjualan di luar negeri, satu orang bisa memegang Rupiah dan Ringgit sekaligus. Saldo setiap mata uang harus terpisah. Penukaran uang dicatat sebagai transaksi tersendiri, supaya selisih kurs terlihat jelas. Lihat [cara mengatur kurs Ringgit dan Dolar Singapura saat pameran](/blog/kurs-ringgit-dan-dolar-singapura-saat-pameran).

## Tanda-tanda pencatatan uang Anda perlu dirapikan

- Anda tidak bisa menjawab berapa uang tunai yang dipegang setiap orang hari ini.
- Setoran hanya dikabarkan lewat chat tanpa catatan.
- Selisih kas ditemukan berminggu-minggu setelah kejadian.
- Uang usaha dan uang pribadi sering tercampur. Baca [cara memisahkan uang pribadi dan uang usaha](/blog/memisahkan-uang-pribadi-dan-uang-usaha).

## Posisi uang per orang di MG-POS

Fitur utama [MG-POS](/) adalah laporan siapa memegang uang berapa. Setiap orang dan rekening punya dompet per mata uang, penjualan otomatis masuk ke dompet yang tepat, dan setoran baru dihitung setelah dikonfirmasi penerimanya. Pemilik bisa melihat posisi uang seluruh usaha dalam satu layar.

[Coba gratis](/daftar) atau [lihat harga](/#harga).
`,
};
export default post;
