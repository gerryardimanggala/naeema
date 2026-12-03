# Panduan MG-POS (PDF)

Sumber `public/panduan/panduan-mg-pos.pdf`, yang dibuka dari menu **Panduan** di aplikasi toko.

- `panduan.html`: isi panduan (bahasa Indonesia). Gambar `*.jpg` adalah screenshot dari toko contoh (`npm run db:seed`).
- Membuat ulang PDF: `node docs/panduan/pdf.js` (perlu Playwright + Chromium), lalu salin `docs/panduan/panduan-mg-pos.pdf` ke `public/panduan/`.
