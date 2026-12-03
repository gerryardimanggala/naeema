// Pembuat SKU otomatis untuk produk dan varian.

const clean = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

/**
 * Kode singkat dari teks, mis. warna. Satu kata: 4 huruf pertama ("Hitam" -> "HITA").
 * Beberapa kata: huruf depan kata-kata awal + 3 huruf kata terakhir, supaya
 * "Soft Pink" (SPIN) dan "Soft Blue" (SBLU) tidak sama-sama jadi "SOFT".
 */
export function shortCode(text: string) {
  const words = text.split(/[\s\-_/]+/).map(clean).filter(Boolean);
  if (!words.length) return "";
  if (words.length === 1) return words[0].slice(0, 4);
  return words.slice(0, -1).map((w) => w[0]).join("") + words[words.length - 1].slice(0, 3);
}

/** Bagian SKU dari ukuran, ditulis utuh tanpa spasi ("All size" -> "ALLSIZE"). */
export function sizeCode(size: string) {
  return clean(size);
}

/**
 * SKU varian: dasar + kode warna + ukuran, mis. "PSC-SPIN-M". Kalau sudah dipakai
 * (di `used`), diberi akhiran angka: "PSC-SPIN-M-2". SKU yang dipilih ditambahkan ke `used`.
 */
export function variantSku(base: string, color: string, size: string, used: Set<string>) {
  const sku = [base.toUpperCase().replace(/\s+/g, ""), shortCode(color), sizeCode(size)].filter(Boolean).join("-") || "SKU";
  let out = sku;
  for (let i = 2; used.has(out); i++) out = `${sku}-${i}`;
  used.add(out);
  return out;
}
