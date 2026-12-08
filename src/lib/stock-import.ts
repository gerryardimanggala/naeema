// Import stok dari Excel (.xlsx) dan template Excel-nya.
// Sengaja tidak bergantung pada Next.js supaya bisa diuji langsung.
import ExcelJS from "exceljs";
import type { PrismaClient } from "@prisma/client";
import type { T, Vars } from "./i18n-core";
import { BusinessError, type Actor } from "./services";
import { variantSku } from "./sku";

type Db = PrismaClient;

export const MAX_IMPORT_ROWS = 2000;

/** Kolom template. Label ditulis dalam bahasa Indonesia dan diterjemahkan dengan t(). */
export const COLUMNS = [
  { key: "sku", label: "SKU", width: 16 },
  { key: "name", label: "Nama produk", width: 28 },
  { key: "category", label: "Kategori", width: 16 },
  { key: "brand", label: "Brand", width: 14 },
  { key: "color", label: "Warna", width: 14 },
  { key: "size", label: "Ukuran", width: 10 },
  { key: "priceIdr", label: "Harga IDR", width: 13 },
  { key: "priceMyr", label: "Harga MYR", width: 12 },
  { key: "priceSgd", label: "Harga SGD", width: 12 },
  { key: "qty", label: "Jumlah|qty", width: 11 },
] as const;
type ColKey = (typeof COLUMNS)[number]["key"];

/** Judul kolom yang dikenali (huruf kecil, tanpa spasi/tanda baca), dalam bahasa Indonesia dan Inggris. */
const HEADER_ALIASES: Record<ColKey, string[]> = {
  sku: ["sku", "kodesku", "kodebarang", "kode", "code"],
  name: ["namaproduk", "produk", "nama", "namabarang", "productname", "product", "name"],
  category: ["kategori", "category"],
  brand: ["brand", "merek", "merk", "brandproduk"],
  color: ["warna", "color", "colour"],
  size: ["ukuran", "size"],
  priceIdr: ["hargaidr", "idrprice", "harga", "hargarp", "price", "priceidr"],
  priceMyr: ["hargamyr", "myrprice", "pricemyr"],
  priceSgd: ["hargasgd", "sgdprice", "pricesgd"],
  qty: ["jumlah", "qty", "quantity", "stok", "stock", "jumlahstok"],
};

export type ImportRow = {
  row: number;
  sku: string;
  name: string;
  category: string;
  brand: string;
  color: string;
  size: string;
  priceIdr: number | null;
  priceMyr: number | null;
  priceSgd: number | null;
  qty: number | null;
};

export type ImportMessage = { row?: number; key: string; vars?: Vars };

/** Gagal validasi: tidak ada yang disimpan. Berisi daftar masalah per baris. */
export class ImportError extends Error {
  constructor(public problems: ImportMessage[]) {
    super(problems.map((p) => (p.row ? `Baris ${p.row}: ${p.key}` : p.key)).join("\n"));
  }
}

/** ADD = barang masuk, SET = stock opname, PRODUCTS = hanya produk dan harga (stok tidak diubah). */
export type ImportMode = "ADD" | "SET" | "PRODUCTS";

export type ImportSummary = {
  newProducts: number;
  newVariants: number;
  updatedPrices: number;
  updatedBrands: number;
  stockRows: number;
  totalQty: number;
};

// ---------- membaca file ----------

function cellText(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((r) => r.text).join("");
    if ("result" in v) return cellText(v.result as ExcelJS.CellValue);
    if ("text" in v) return String(v.text);
    if ("error" in v) return "";
    return "";
  }
  return String(v);
}

function cellNumber(v: ExcelJS.CellValue): number | string | null {
  if (v != null && typeof v === "object" && "result" in v) return cellNumber(v.result as ExcelJS.CellValue);
  if (typeof v === "number") return v;
  const s = cellText(v).trim();
  return s === "" ? null : s;
}

const normHeader = (s: string) => s.toLowerCase().split("|")[0].replace(/[^a-z0-9]/g, "");

/**
 * Angka harga dari sel. Angka asli Excel dipakai apa adanya. Teks seperti "Rp 89.000" atau "45,50"
 * dibaca dengan aturan: rupiah tanpa desimal (titik/koma = pemisah ribuan); MYR/SGD memakai
 * tanda terakhir (titik atau koma) sebagai desimal.
 */
export function parsePrice(raw: number | string | null, currency: string): number | null | "invalid" {
  if (raw == null) return null;
  const dec = currency === "IDR" ? 0 : 2;
  let n: number;
  if (typeof raw === "number") n = raw;
  else {
    const s = raw.replace(/[^0-9.,-]/g, "");
    if (!/\d/.test(s)) return "invalid";
    if (dec === 0) n = Number(s.replace(/[.,]/g, ""));
    else {
      const last = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
      const digitsAfter = last < 0 ? 0 : s.length - last - 1;
      // "1.500" atau "1,500" dengan 3 angka di belakang dianggap ribuan, bukan desimal.
      if (last < 0 || digitsAfter === 3) n = Number(s.replace(/[.,]/g, ""));
      else n = Number(s.slice(0, last).replace(/[.,]/g, "") + "." + s.slice(last + 1));
    }
  }
  if (!Number.isFinite(n) || n < 0) return "invalid";
  return Math.round(n * 10 ** dec);
}

/** Baca file .xlsx dan ambil baris-baris stok. Baris kosong dilewati. */
/** `products: true` untuk import produk: kolom Jumlah tidak wajib dan diabaikan. */
export async function parseStockFile(
  data: ArrayBuffer | Buffer,
  opts: { products?: boolean } = {},
): Promise<{ rows: ImportRow[]; problems: ImportMessage[] }> {
  const wb = new ExcelJS.Workbook();
  try {
    // exceljs menerima Buffer; tipe bawaannya belum cocok dengan Buffer Node terbaru.
    await wb.xlsx.load((Buffer.isBuffer(data) ? data : Buffer.from(data)) as unknown as ExcelJS.Buffer);
  } catch {
    throw new ImportError([{ key: "File tidak bisa dibaca. Pastikan formatnya Excel (.xlsx)." }]);
  }
  // Cari sheet dan baris judul yang memuat kolom SKU/nama produk dan jumlah.
  for (const ws of wb.worksheets) {
    for (let r = 1; r <= Math.min(ws.rowCount, 15); r++) {
      const cols: Partial<Record<ColKey, number>> = {};
      ws.getRow(r).eachCell((cell, c) => {
        const h = normHeader(cellText(cell.value));
        for (const [key, aliases] of Object.entries(HEADER_ALIASES) as [ColKey, string[]][]) {
          if (cols[key] == null && aliases.includes(h)) {
            cols[key] = c;
            break;
          }
        }
      });
      if (opts.products) {
        if (cols.name != null && (cols.sku != null || cols.priceIdr != null)) return readRows(ws, r, { ...cols, qty: undefined });
      } else if ((cols.sku != null || cols.name != null) && cols.qty != null) return readRows(ws, r, cols);
    }
  }
  throw new ImportError([
    opts.products
      ? { key: "Kolom Nama produk dan Harga IDR tidak ditemukan. Pakai template dari halaman ini." }
      : { key: "Kolom SKU (atau Nama produk) dan Jumlah tidak ditemukan. Pakai template dari halaman ini." },
  ]);
}

function readRows(ws: ExcelJS.Worksheet, headerRow: number, cols: Partial<Record<ColKey, number>>) {
  const rows: ImportRow[] = [];
  const problems: ImportMessage[] = [];
  const get = (r: ExcelJS.Row, k: ColKey) => (cols[k] ? r.getCell(cols[k]!).value : null);
  const txt = (r: ExcelJS.Row, k: ColKey) => cellText(get(r, k)).replace(/\s+/g, " ").trim();
  for (let i = headerRow + 1; i <= ws.rowCount; i++) {
    const r = ws.getRow(i);
    const row: ImportRow = {
      row: i,
      sku: txt(r, "sku").toUpperCase().replace(/\s+/g, ""),
      name: txt(r, "name"),
      category: txt(r, "category"),
      brand: txt(r, "brand"),
      color: txt(r, "color"),
      size: txt(r, "size"),
      priceIdr: null,
      priceMyr: null,
      priceSgd: null,
      qty: null,
    };
    const rawQty = cellNumber(get(r, "qty"));
    const prices = { priceIdr: "IDR", priceMyr: "MYR", priceSgd: "SGD" } as const;
    const empty = !row.sku && !row.name && rawQty == null && Object.keys(prices).every((k) => cellNumber(get(r, k as ColKey)) == null);
    if (empty) continue;
    for (const [k, cur] of Object.entries(prices) as [keyof typeof prices, string][]) {
      const p = parsePrice(cellNumber(get(r, k)), cur);
      if (p === "invalid") problems.push({ row: i, key: "Harga {cur} tidak valid.", vars: { cur } });
      else row[k] = p;
    }
    if (rawQty != null) {
      const q = typeof rawQty === "number" ? rawQty : Number(rawQty.replace(/[.,\s]/g, ""));
      if (!Number.isInteger(q) || q < 0) problems.push({ row: i, key: "Jumlah harus bilangan bulat 0 atau lebih." });
      else row.qty = q;
    }
    rows.push(row);
    if (rows.length > MAX_IMPORT_ROWS) throw new ImportError([{ key: "Maksimal {n} baris per file. Bagi menjadi beberapa file.", vars: { n: MAX_IMPORT_ROWS } }]);
  }
  if (!rows.length && !problems.length) problems.push({ key: "Tidak ada baris produk di file ini." });
  return { rows, problems };
}

// ---------- menyimpan ----------

const lower = (s: string | null | undefined) => (s ?? "").trim().toLowerCase();

/** SKU otomatis: inisial nama produk + kode warna + ukuran, mis. "PC-HITA-M" atau "PC-SPIN-M". */
function makeSku(name: string, color: string, size: string, used: Set<string>) {
  const words = name.split(/\s+/).map((w) => w.toUpperCase().replace(/[^A-Z0-9]/g, "")).filter(Boolean);
  const base = (words.length > 1 ? words.map((w) => w[0]).join("") : (words[0] ?? "P").slice(0, 4)).slice(0, 5);
  return variantSku(base, color, size, used);
}

type Plan =
  | { kind: "existing"; row: ImportRow; variantId: number; prices: { currency: string; price: number }[]; priceIdr?: number }
  | { kind: "new"; row: ImportRow; sku: string; productKey: string; productName: string; categoryName: string; brandName: string; existingProductId?: number };

/**
 * Simpan isi file: produk/varian baru dibuat, harga yang berubah diperbarui, lalu stok
 * ditambahkan (ADD = barang masuk) atau diganti dengan jumlah di file (SET = stock opname).
 * Semua baris diperiksa dulu; kalau ada satu saja yang salah, tidak ada yang disimpan.
 */
export async function importStock(
  db: Db,
  user: Actor,
  input: { locationId?: number; mode: ImportMode; rows: ImportRow[]; note?: string; parseProblems?: ImportMessage[] },
): Promise<ImportSummary> {
  const bid = user.businessId;
  if (!["ADD", "SET", "PRODUCTS"].includes(input.mode)) throw new BusinessError("Pilih cara import.");
  const loc = input.mode === "PRODUCTS" ? null : await db.location.findFirst({ where: { id: input.locationId ?? 0, businessId: bid } });
  if (input.mode !== "PRODUCTS" && !loc) throw new BusinessError("Lokasi tidak ditemukan.");
  if (!input.rows.length) throw new ImportError([{ key: "Tidak ada baris produk di file ini." }]);

  const [variants, products, categories, brands] = await Promise.all([
    db.variant.findMany({ where: { businessId: bid }, include: { prices: true, product: true } }),
    db.product.findMany({ where: { businessId: bid } }),
    db.category.findMany({ where: { businessId: bid } }),
    db.brand.findMany({ where: { businessId: bid } }),
  ]);
  const bySku = new Map(variants.map((v) => [v.sku, v]));
  const byNameDetail = new Map(variants.map((v) => [`${lower(v.product.name)}|${lower(v.color)}|${lower(v.size)}`, v]));
  const productByName = new Map(products.map((p) => [lower(p.name), p]));
  const categoryNames = new Map(categories.map((c) => [lower(c.name), c]));
  const usedSkus = new Set(variants.map((v) => v.sku));
  const seenSku = new Map<string, number>();
  const seenNew = new Map<string, number>();
  const newProductCategory = new Map<string, string>(); // kategori produk baru dari baris sebelumnya di file
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const brandNames = new Map(brands.map((b) => [lower(b.name), b]));
  // Brand yang ditulis di file per produk (kunci = nama produk huruf kecil), supaya satu produk tidak dapat dua brand.
  const fileBrand = new Map<string, { name: string; row: number }>();
  const brandUpdates = new Map<number, string>(); // produk lama yang brand-nya diganti lewat file
  const noteBrand = (row: ImportRow, productKey: string, fail: (key: string, vars?: Vars) => void) => {
    if (!row.brand) return true;
    const prev = fileBrand.get(productKey);
    if (prev && lower(prev.name) !== lower(row.brand)) {
      fail("Brand {name} berbeda dengan baris {prev} untuk produk yang sama.", { name: row.brand, prev: prev.row });
      return false;
    }
    if (!prev) fileBrand.set(productKey, { name: row.brand, row: row.row });
    return true;
  };
  const planBrandUpdate = (row: ImportRow, product: { id: number; brandId: number | null }) => {
    if (!row.brand) return;
    const current = product.brandId ? brandById.get(product.brandId)?.name : undefined;
    if (lower(current) !== lower(row.brand)) brandUpdates.set(product.id, row.brand);
  };

  const problems: ImportMessage[] = [];
  const plans: Plan[] = [];
  for (const row of input.rows) {
    const fail = (key: string, vars?: Vars) => problems.push({ row: row.row, key, vars });
    if (row.sku) {
      const prev = seenSku.get(row.sku);
      if (prev) {
        fail("SKU {sku} sudah ada di baris {prev}.", { sku: row.sku, prev });
        continue;
      }
      seenSku.set(row.sku, row.row);
    }
    const existing = row.sku ? bySku.get(row.sku) : row.name ? byNameDetail.get(`${lower(row.name)}|${lower(row.color)}|${lower(row.size)}`) : undefined;
    if (existing) {
      if (noteBrand(row, lower(existing.product.name), fail)) planBrandUpdate(row, existing.product);
      const prices: { currency: string; price: number }[] = [];
      for (const [cur, p] of [["MYR", row.priceMyr], ["SGD", row.priceSgd]] as const) {
        if (p != null && p !== existing.prices.find((x) => x.currency === cur)?.price) prices.push({ currency: cur, price: p });
      }
      const priceIdr = row.priceIdr != null && row.priceIdr !== existing.priceIdr ? row.priceIdr : undefined;
      if (row.priceIdr === 0) fail("Harga IDR harus lebih dari 0.");
      plans.push({ kind: "existing", row, variantId: existing.id, prices, priceIdr });
      continue;
    }
    // Varian baru.
    if (!row.name) {
      fail("SKU {sku} belum ada. Isi Nama produk, Kategori, dan Harga IDR untuk menambahkannya.", { sku: row.sku });
      continue;
    }
    const detailKey = `${lower(row.name)}|${lower(row.color)}|${lower(row.size)}`;
    const dupNew = seenNew.get(detailKey);
    if (dupNew) {
      fail("Produk {name} dengan warna/ukuran yang sama sudah ada di baris {prev}.", { name: row.name, prev: dupNew });
      continue;
    }
    seenNew.set(detailKey, row.row);
    const product = productByName.get(lower(row.name));
    if (!noteBrand(row, lower(row.name), fail)) continue;
    if (product) planBrandUpdate(row, product);
    const categoryName =
      row.category ||
      (product ? categories.find((c) => c.id === product.categoryId)?.name : newProductCategory.get(lower(row.name))) ||
      "";
    if (!product && categoryName && !newProductCategory.has(lower(row.name))) newProductCategory.set(lower(row.name), categoryName);
    if (!categoryName) fail("Isi Kategori untuk produk baru {name}.", { name: row.name });
    const badIdr = input.parseProblems?.some((p) => p.row === row.row && p.vars?.cur === "IDR");
    if (!row.priceIdr && !badIdr) fail("Isi Harga IDR untuk produk baru {name}.", { name: row.name });
    let sku = row.sku;
    if (sku) usedSkus.add(sku);
    else sku = makeSku(row.name, row.color, row.size, usedSkus);
    plans.push({ kind: "new", row, sku, productKey: lower(row.name), productName: row.name, categoryName, brandName: row.brand, existingProductId: product?.id });
  }
  // Masalah saat membaca file (harga/jumlah salah) digabung supaya semua tampil sekaligus.
  problems.push(...(input.parseProblems ?? []));
  if (problems.length) throw new ImportError(problems.sort((a, b) => (a.row ?? 0) - (b.row ?? 0)));

  const summary: ImportSummary = { newProducts: 0, newVariants: 0, updatedPrices: 0, updatedBrands: 0, stockRows: 0, totalQty: 0 };
  const note = input.note || "Import Excel";
  await db.$transaction(
    async (tx) => {
      const categoryIds = new Map<string, number>([...categoryNames].map(([k, c]) => [k, c.id]));
      const productIds = new Map<string, number>([...productByName].map(([k, p]) => [k, p.id]));
      // Brand yang belum ada dibuat otomatis, seperti kategori.
      const brandIds = new Map<string, number>([...brandNames].map(([k, b]) => [k, b.id]));
      const brandId = async (name: string) => {
        if (!name) return null;
        let id = brandIds.get(lower(name));
        if (!id) {
          id = (await tx.brand.create({ data: { businessId: bid, name: name.slice(0, 60) } })).id;
          brandIds.set(lower(name), id);
        }
        return id;
      };
      for (const [productId, name] of brandUpdates) {
        await tx.product.update({ where: { id: productId }, data: { brandId: await brandId(name) } });
        summary.updatedBrands++;
      }
      for (const plan of plans) {
        let variantId: number;
        if (plan.kind === "existing") {
          variantId = plan.variantId;
          if (plan.priceIdr != null || plan.prices.length) summary.updatedPrices++;
          if (plan.priceIdr != null) await tx.variant.update({ where: { id: variantId }, data: { priceIdr: plan.priceIdr } });
          for (const p of plan.prices) {
            await tx.variantPrice.upsert({
              where: { variantId_currency: { variantId, currency: p.currency } },
              create: { variantId, currency: p.currency, price: p.price },
              update: { price: p.price },
            });
          }
        } else {
          let productId = productIds.get(plan.productKey);
          if (!productId) {
            const ck = lower(plan.categoryName);
            let categoryId = categoryIds.get(ck);
            if (!categoryId) {
              categoryId = (await tx.category.create({ data: { businessId: bid, name: plan.categoryName } })).id;
              categoryIds.set(ck, categoryId);
            }
            const pBrand = plan.brandName || fileBrand.get(plan.productKey)?.name || "";
            productId = (await tx.product.create({ data: { businessId: bid, name: plan.productName, categoryId, brandId: await brandId(pBrand) } })).id;
            productIds.set(plan.productKey, productId);
            summary.newProducts++;
          }
          const r = plan.row;
          variantId = (
            await tx.variant.create({
              data: {
                businessId: bid, productId, sku: plan.sku, color: r.color || null, size: r.size || null, priceIdr: r.priceIdr!,
                prices: {
                  create: [
                    ...(r.priceMyr ? [{ currency: "MYR", price: r.priceMyr }] : []),
                    ...(r.priceSgd ? [{ currency: "SGD", price: r.priceSgd }] : []),
                  ],
                },
              },
            })
          ).id;
          summary.newVariants++;
        }

        const qty = plan.row.qty;
        if (qty == null || !loc) continue;
        const key = { variantId_locationId: { variantId, locationId: loc.id } };
        let delta = qty;
        if (input.mode === "SET") delta = qty - ((await tx.stock.findUnique({ where: key }))?.qty ?? 0);
        if (delta === 0) continue;
        await tx.stock.upsert({ where: key, create: { variantId, locationId: loc.id, qty: delta }, update: { qty: { increment: delta } } });
        await tx.stockMove.create({
          data: {
            businessId: bid,
            type: input.mode === "ADD" ? "IN" : "ADJUST",
            variantId,
            toLocationId: delta > 0 ? loc.id : null,
            fromLocationId: delta < 0 ? loc.id : null,
            qty: Math.abs(delta),
            note,
            userId: user.id,
          },
        });
        summary.stockRows++;
        summary.totalQty += delta;
      }
    },
    { timeout: 120_000, maxWait: 15_000 },
  );
  return summary;
}

// ---------- template ----------

type TemplateVariant = {
  sku: string;
  color: string | null;
  size: string | null;
  priceIdr: number;
  prices: { currency: string; price: number }[];
  product: { name: string; category: { name: string }; brand?: { name: string } | null };
};

/** Template Excel siap pakai. Kalau toko sudah punya produk, semua varian aktif sudah terisi; tinggal isi Jumlah. */
export async function buildStockTemplate(t: T, variants: TemplateVariant[], categories: string[], brands: string[] = []): Promise<Buffer> {
  return buildTemplate(t, variants, categories, false, brands);
}

/** Template import produk: kolom sama tanpa Jumlah. */
export async function buildProductTemplate(t: T, variants: TemplateVariant[], categories: string[], brands: string[] = []): Promise<Buffer> {
  return buildTemplate(t, variants, categories, true, brands);
}

async function buildTemplate(t: T, variants: TemplateVariant[], categories: string[], products: boolean, brands: string[]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "MG-POS";
  const cols = products ? COLUMNS.filter((c) => c.key !== "qty") : COLUMNS;
  const ws = wb.addWorksheet(products ? t("Produk|menu") : t("Stok"), { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = cols.map((c) => ({ header: t(c.label), key: c.key, width: c.width }));
  const head = ws.getRow(1);
  head.font = { bold: true, color: { argb: "FFFFFFFF" } };
  head.alignment = { vertical: "middle" };
  head.height = 20;
  cols.forEach((c, i) => {
    head.getCell(i + 1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: c.key === "qty" ? "FF15803D" : "FF404040" } };
  });
  for (const v of variants) {
    const price = (cur: string) => {
      const p = v.prices.find((x) => x.currency === cur);
      return p ? p.price / 100 : null;
    };
    ws.addRow({
      sku: v.sku, name: v.product.name, category: v.product.category.name, brand: v.product.brand?.name ?? "", color: v.color ?? "", size: v.size ?? "",
      priceIdr: v.priceIdr, priceMyr: price("MYR"), priceSgd: price("SGD"), ...(products ? {} : { qty: null }),
    });
  }
  ws.getColumn("priceIdr").numFmt = "#,##0";
  ws.getColumn("priceMyr").numFmt = "#,##0.00";
  ws.getColumn("priceSgd").numFmt = "#,##0.00";
  ws.getColumn("sku").numFmt = "@";
  const last = Math.max(variants.length + 1, 500);
  const qtyCol = COLUMNS.findIndex((c) => c.key === "qty") + 1;
  const qtyLetter = String.fromCharCode(64 + qtyCol);
  for (let r = 2; r <= last && !products; r++) {
    ws.getCell(`${qtyLetter}${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0FDF4" } };
    ws.getCell(`${qtyLetter}${r}`).dataValidation = {
      type: "whole", operator: "greaterThanOrEqual", formulae: [0], allowBlank: true, showErrorMessage: true,
      error: t("Isi bilangan bulat 0 atau lebih."),
    };
  }

  const help = wb.addWorksheet(t("Petunjuk"));
  help.getColumn(1).width = 110;
  const productLines: [string, boolean?][] = [
    [t("Cara mengisi template produk MG-POS"), true],
    [""],
    [t("1. Satu baris = satu varian (mis. Pashmina Ceruty warna Hitam). Isi Nama produk, Kategori, dan Harga IDR.")],
    [t("2. Warna, Ukuran, Harga MYR, dan Harga SGD opsional. Kategori yang belum ada dibuat otomatis.")],
    [t("Brand (opsional): isi untuk memasang atau mengganti brand produk. Brand yang belum ada dibuat otomatis. Kosongkan kalau tidak ingin mengubah brand.")],
    [t("3. SKU boleh dikosongkan, nanti dibuat otomatis. Produk yang sudah ada dikenali dari SKU; jangan ubah SKU produk lama.")],
    [t("4. Untuk produk yang sudah ada, harga di file menggantikan harga di aplikasi kalau berbeda.")],
    [t("5. Simpan sebagai .xlsx, lalu upload di menu Produk → Import produk dari Excel. Stok tidak berubah; isi stok lewat menu Stok.")],
    [t("6. Kalau ada baris yang salah, tidak ada yang disimpan. Perbaiki baris yang disebut, lalu upload lagi.")],
    [""],
    [t("Contoh baris produk baru:"), true],
    [`${t("Nama produk")}: Pashmina Ceruty · ${t("Kategori")}: Hijab · ${t("Brand")}: Naeema · ${t("Warna")}: Soft Pink · ${t("Harga IDR")}: 89000 · ${t("Harga MYR")}: 35`],
    [""],
    [t("Kategori yang sudah ada:"), true],
    [categories.length ? categories.join(", ") : t("(belum ada; kategori baru dibuat otomatis)")],
    [""],
    [t("Brand yang sudah ada:"), true],
    [brands.length ? brands.join(", ") : t("(belum ada; brand baru dibuat otomatis)")],
  ];
  const stockLines: [string, boolean?][] = [
    [t("Cara mengisi template stok MG-POS"), true],
    [""],
    [t("1. Isi kolom Jumlah untuk setiap barang. Baris dengan Jumlah kosong tidak mengubah stok.")],
    [t("2. Produk yang sudah ada dikenali dari SKU. Jangan ubah SKU produk lama.")],
    [t("3. Produk baru: tambahkan baris di bawahnya dengan Nama produk, Kategori, dan Harga IDR. SKU boleh dikosongkan, nanti dibuat otomatis.")],
    [t("4. Warna dan Ukuran opsional. Satu baris = satu varian (mis. Pashmina Ceruty warna Hitam).")],
    [t("Brand (opsional): isi untuk memasang atau mengganti brand produk. Brand yang belum ada dibuat otomatis. Kosongkan kalau tidak ingin mengubah brand.")],
    [t("5. Harga MYR dan SGD opsional. Kalau harga di file berbeda dengan di aplikasi, harga di aplikasi ikut diperbarui.")],
    [t("6. Simpan sebagai .xlsx, lalu upload di menu Stok → Import Excel. Pilih lokasi dan cara import:")],
    [t("   • Tambah ke stok (barang masuk): Jumlah ditambahkan ke stok yang ada.")],
    [t("   • Ganti stok (stock opname): stok di lokasi itu diganti dengan Jumlah di file.")],
    [t("7. Kalau ada baris yang salah, tidak ada yang disimpan. Perbaiki baris yang disebut, lalu upload lagi.")],
    [""],
    [t("Contoh baris produk baru:"), true],
    [`${t("Nama produk")}: Pashmina Ceruty · ${t("Kategori")}: Hijab · ${t("Brand")}: Naeema · ${t("Warna")}: Hitam · ${t("Harga IDR")}: 89000 · ${t("Harga MYR")}: 35 · ${t("Jumlah|qty")}: 50`],
    [""],
    [t("Kategori yang sudah ada:"), true],
    [categories.length ? categories.join(", ") : t("(belum ada; kategori baru dibuat otomatis)")],
    [""],
    [t("Brand yang sudah ada:"), true],
    [brands.length ? brands.join(", ") : t("(belum ada; brand baru dibuat otomatis)")],
  ];
  for (const [text, bold] of products ? productLines : stockLines) {
    const row = help.addRow([text]);
    if (bold) row.font = { bold: true };
  }
  help.getRow(1).font = { bold: true, size: 14 };

  return Buffer.from(await wb.xlsx.writeBuffer());
}
