import type { MdPost } from ".";

const post: MdPost = {
  slug: "mengatur-akses-karyawan-kasir-dengan-pin",
  title: "Mengatur Akses Karyawan Kasir dengan PIN dan Peran untuk Mencegah Kecurangan",
  seoTitle: "Mengatur Akses Karyawan Kasir dengan PIN & Peran",
  description:
    "Cara membagi akses aplikasi kasir untuk pemilik, admin, dan staf, memakai PIN pribadi, dan kebiasaan sederhana untuk mencegah kecurangan kasir.",
  published: "2026-12-08",
  keywords: ["akses karyawan kasir", "PIN kasir", "mencegah kecurangan kasir", "hak akses aplikasi kasir", "kontrol karyawan toko"],
  md: `
Sebagian besar karyawan jujur. Tetapi sistem yang longgar membuka peluang kesalahan dan kecurangan, dan ketika ada selisih, karyawan yang jujur pun ikut dicurigai. Pengaturan akses yang jelas melindungi usaha dan juga melindungi karyawan.

## Satu orang, satu akun

Jangan berbagi satu login untuk semua kasir. Dengan akun pribadi:

- Setiap transaksi tercatat atas nama kasir yang membuatnya.
- Uang tunai masuk ke dompet kasir yang menerimanya.
- Kalau ada selisih, penelusurannya jelas.

Untuk login cepat di kasir, PIN 4 sampai 8 angka lebih praktis daripada kata sandi panjang. Minta setiap karyawan menjaga PIN-nya sendiri, dan ganti PIN kalau ada yang keluar.

## Bagi peran sesuai tugas

Pembagian yang umum dipakai:

- **Pemilik (owner)**: melihat semua data, mengatur toko, langganan, dan pengguna.
- **Admin**: mengelola produk, harga, stok, laporan, dan pengaturan operasional.
- **Staf**: berjualan di kasir, mencatat pengeluaran, dan melihat yang perlu untuk tugasnya.

Staf tidak perlu mengubah harga, menghapus produk, atau melihat laporan keuangan lengkap.

## Kebiasaan yang mencegah kecurangan

1. **Setoran dikonfirmasi penerima.** Uang dianggap sudah disetor setelah diterima pemilik atau admin. Lihat [cara rekap setoran kasir](/blog/cara-rekap-setoran-kasir-uang-dipegang-banyak-orang).
2. **Hitung kas di akhir shift**, bandingkan dengan saldo dompet kasir di catatan.
3. **Pembatalan transaksi tercatat**, bukan dihapus. Lihat siapa yang membatalkan dan kapan.
4. **Penyesuaian stok perlu alasan.** Lihat polanya saat [stock opname](/blog/cara-stock-opname-toko-kecil).
5. **Struk untuk setiap transaksi**, supaya pembeli juga ikut mengawasi.

## Saat karyawan berhenti

Nonaktifkan akunnya di hari terakhir. Pastikan uang yang masih tercatat di dompetnya sudah disetor dan dikonfirmasi sebelum akun dinonaktifkan.

## Perlindungan dari tebakan PIN

PIN pendek bisa ditebak kalau tidak ada batasan. Pilih aplikasi yang mengunci akun sementara setelah beberapa kali PIN salah.

## Akses dan PIN di MG-POS

Di [MG-POS](/), setiap anggota tim masuk dengan nama dan PIN masing-masing, dengan peran owner, admin, atau staf. Akun dikunci sementara setelah beberapa kali PIN salah, setoran harus dikonfirmasi orang lain, dan transaksi yang dibatalkan tetap tercatat. Jumlah pengguna tidak dibatasi.

[Coba gratis](/daftar) dan buat akun untuk tim Anda.
`,
};
export default post;
