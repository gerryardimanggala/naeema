// Alamat utama website MG-POS. Dipakai untuk canonical, sitemap, robots.txt, dan data terstruktur (SEO).
// Bisa diganti lewat env NEXT_PUBLIC_SITE_URL (tanpa garis miring di akhir).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://mgpos.id").replace(/\/+$/, "");
export const SITE_NAME = "MG-POS";

/** Gambar pratinjau untuk WhatsApp, Facebook, X, dan hasil pencarian (1200 x 630). */
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "MG-POS: aplikasi kasir online untuk toko, marketplace, dan pameran" };

/** Halaman depan per bahasa. Bahasa Indonesia di "/", bahasa Inggris di "/en". */
export const HOME_PATH = { id: "/", en: "/en" } as const;

/** Untuk metadata `alternates.languages` (hreflang) halaman depan. */
export const HOME_HREFLANG = { "id-ID": HOME_PATH.id, en: HOME_PATH.en, "x-default": HOME_PATH.id };

/** Robots untuk halaman aplikasi (setelah masuk, login, daftar, admin): jangan masuk hasil pencarian. */
export const NOINDEX = { index: false, follow: true } as const;

export function absUrl(path: string) {
  return path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** <script type="application/ld+json"> aman: cegah "</script>" di dalam teks. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
