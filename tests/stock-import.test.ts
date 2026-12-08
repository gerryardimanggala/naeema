// Jalankan: TEST_DATABASE_URL=postgresql://... npm test
// Memakai database Postgres terpisah; SEMUA ISINYA DIHAPUS setiap tes berjalan.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import ExcelJS from "exceljs";
import { PrismaClient } from "@prisma/client";
import { makeT } from "../src/lib/i18n-core";
import { buildProductTemplate, buildStockTemplate, importStock, parsePrice, parseStockFile, ImportError, type ImportRow } from "../src/lib/stock-import";
import type { Actor } from "../src/lib/services";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Isi TEST_DATABASE_URL dengan database Postgres khusus tes.");
if (url === process.env.DATABASE_URL) throw new Error("TEST_DATABASE_URL tidak boleh sama dengan DATABASE_URL.");
const db = new PrismaClient({ datasourceUrl: url });

let owner: Actor, other: Actor;
let gudang: number, otherGudang: number, hitam: number;

before(async () => {
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url, DATABASE_URL_UNPOOLED: url }, stdio: "ignore" });
  const tables = await db.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  await db.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`);
  const a = (await db.business.create({ data: { name: "Naeema", slug: "naeema" } })).id;
  owner = await db.user.create({ data: { businessId: a, name: "Owner", role: "OWNER" } });
  gudang = (await db.location.create({ data: { businessId: a, name: "Gudang", type: "WAREHOUSE" } })).id;
  const cat = await db.category.create({ data: { businessId: a, name: "Hijab" } });
  const p = await db.product.create({
    data: {
      businessId: a, name: "Pashmina Ceruty", categoryId: cat.id,
      variants: { create: [
        { businessId: a, sku: "PC-HTM", color: "Hitam", priceIdr: 89000, prices: { create: { currency: "MYR", price: 3500 } } },
        { businessId: a, sku: "PC-MOC", color: "Mocca", priceIdr: 89000 },
      ] },
    },
    include: { variants: true },
  });
  hitam = p.variants.find((v) => v.sku === "PC-HTM")!.id;
  const b = (await db.business.create({ data: { name: "Toko Lain", slug: "toko-lain" } })).id;
  other = await db.user.create({ data: { businessId: b, name: "Owner Lain", role: "OWNER" } });
  otherGudang = (await db.location.create({ data: { businessId: b, name: "Gudang", type: "WAREHOUSE" } })).id;
});

const qty = async (sku: string, loc = gudang) => {
  const v = await db.variant.findFirst({ where: { sku, businessId: owner.businessId }, include: { stocks: true } });
  return v?.stocks.find((s) => s.locationId === loc)?.qty ?? 0;
};

async function template() {
  const variants = await db.variant.findMany({
    where: { businessId: owner.businessId }, include: { prices: true, product: { include: { category: true } } }, orderBy: { sku: "asc" },
  });
  return buildStockTemplate(makeT("id"), variants, ["Hijab"]);
}

test("harga dari teks: rupiah tanpa desimal, MYR/SGD dengan desimal", () => {
  assert.equal(parsePrice("Rp 89.000", "IDR"), 89000);
  assert.equal(parsePrice(89000, "IDR"), 89000);
  assert.equal(parsePrice("45,50", "MYR"), 4550);
  assert.equal(parsePrice("45.5", "SGD"), 4550);
  assert.equal(parsePrice("1.500", "MYR"), 150000);
  assert.equal(parsePrice(35, "MYR"), 3500);
  assert.equal(parsePrice("abc", "IDR"), "invalid");
  assert.equal(parsePrice(null, "IDR"), null);
});

test("template berisi produk toko; isi Jumlah dan tambah produk baru lalu import", async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load((await template()) as unknown as ExcelJS.Buffer);
  const ws = wb.worksheets[0];
  assert.equal(ws.getRow(1).getCell(1).value, "SKU");
  assert.equal(ws.getRow(2).getCell(1).value, "PC-HTM");
  assert.equal(ws.getRow(2).getCell(8).value, 35); // harga MYR
  ws.getRow(2).getCell(10).value = 40; // PC-HTM
  // PC-MOC dibiarkan kosong: stok tidak berubah.
  ws.getRow(4).values = ["", "Bergo Instan", "Bergo", "Naeema", "Sage", "M", 65000, "25,00", null, 12];
  ws.getRow(5).values = ["", "Bergo Instan", "", "", "Sage", "L", "Rp 65.000", null, null, 3];
  const file = Buffer.from(await wb.xlsx.writeBuffer());

  const { rows, problems } = await parseStockFile(file);
  assert.deepEqual(problems, []);
  assert.equal(rows.length, 4);
  const s = await importStock(db, owner, { locationId: gudang, mode: "ADD", rows });
  assert.deepEqual(s, { newProducts: 1, newVariants: 2, updatedPrices: 0, updatedBrands: 0, stockRows: 3, totalQty: 55 });
  assert.equal(await qty("PC-HTM"), 40);
  assert.equal(await qty("PC-MOC"), 0);
  const bergo = await db.product.findFirst({ where: { name: "Bergo Instan" }, include: { category: true, brand: true, variants: { include: { prices: true } } } });
  assert.equal(bergo!.category.name, "Bergo"); // kategori baru dibuat otomatis
  assert.equal(bergo!.brand!.name, "Naeema"); // brand baru dibuat otomatis
  assert.deepEqual(bergo!.variants.map((v) => v.sku).sort(), ["BI-SAGE-L", "BI-SAGE-M"]);
  assert.equal(bergo!.variants.find((v) => v.size === "M")!.prices[0].price, 2500);
  assert.equal(await db.stockMove.count({ where: { type: "IN", note: "Import Excel" } }), 3);

  // Import kedua: tambah lagi; produk tanpa SKU dikenali dari nama + warna + ukuran.
  await importStock(db, owner, { locationId: gudang, mode: "ADD", rows });
  assert.equal(await qty("PC-HTM"), 80);
  assert.equal(await qty("BI-SAGE-M"), 24);
  assert.equal(await db.variant.count({ where: { productId: bergo!.id } }), 2);
});

const row = (r: Partial<ImportRow>): ImportRow => ({
  row: 2, sku: "", name: "", category: "", brand: "", color: "", size: "", priceIdr: null, priceMyr: null, priceSgd: null, qty: null, ...r,
});

test("ganti stok (opname) mencatat selisih dan memperbarui harga yang berubah", async () => {
  const s = await importStock(db, owner, {
    locationId: gudang, mode: "SET",
    rows: [row({ sku: "PC-HTM", qty: 75, priceIdr: 95000, priceMyr: 3800 }), row({ row: 3, sku: "PC-MOC", qty: 0 })],
  });
  assert.equal(s.stockRows, 1); // PC-MOC sudah 0
  assert.equal(s.updatedPrices, 1);
  assert.equal(await qty("PC-HTM"), 75);
  const v = await db.variant.findUnique({ where: { id: hitam }, include: { prices: true } });
  assert.equal(v!.priceIdr, 95000);
  assert.equal(v!.prices.find((p) => p.currency === "MYR")!.price, 3800);
  const adj = await db.stockMove.findFirst({ where: { type: "ADJUST", variantId: hitam } });
  assert.equal(adj!.qty, 5);
  assert.equal(adj!.fromLocationId, gudang);
});

test("baris salah: tidak ada yang disimpan dan semua masalah dilaporkan", async () => {
  const before = await qty("PC-HTM");
  await assert.rejects(
    importStock(db, owner, {
      locationId: gudang, mode: "ADD",
      rows: [
        row({ sku: "PC-HTM", qty: 10 }),
        row({ row: 3, sku: "PC-HTM", qty: 1 }),
        row({ row: 4, sku: "XX-BARU", qty: 1 }),
        row({ row: 5, name: "Mukena Baru", qty: 1 }),
      ],
    }),
    (e: unknown) => {
      assert.ok(e instanceof ImportError);
      assert.deepEqual(e.problems.map((p) => p.row), [3, 4, 5, 5]);
      return true;
    },
  );
  assert.equal(await qty("PC-HTM"), before);
  assert.equal(await db.product.count({ where: { name: "Mukena Baru" } }), 0);
});

test("file tanpa kolom yang dikenali ditolak; jumlah negatif dilaporkan", async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Data");
  ws.addRow(["Kode", "Stok"]);
  ws.addRow(["PC-HTM", -2]);
  const { rows, problems } = await parseStockFile(Buffer.from(await wb.xlsx.writeBuffer()));
  assert.equal(rows.length, 1);
  assert.equal(problems[0].row, 2);
  const wb2 = new ExcelJS.Workbook();
  wb2.addWorksheet("X").addRow(["Apa", "Ini"]);
  await assert.rejects(parseStockFile(Buffer.from(await wb2.xlsx.writeBuffer())), ImportError);
  await assert.rejects(parseStockFile(Buffer.from("bukan excel")), ImportError);
});

test("bisnis lain tidak bisa import ke lokasi atau SKU bisnis pertama", async () => {
  await assert.rejects(importStock(db, other, { locationId: gudang, mode: "ADD", rows: [row({ sku: "PC-HTM", qty: 1 })] }), /Lokasi tidak ditemukan/);
  // SKU yang sama di bisnis lain dianggap SKU baru milik bisnis itu sendiri.
  await assert.rejects(importStock(db, other, { locationId: otherGudang, mode: "ADD", rows: [row({ sku: "PC-HTM", qty: 1 })] }), ImportError);
});

test("import produk: tanpa kolom Jumlah, produk dibuat dan harga diperbarui, stok tidak berubah", async () => {
  const variants = await db.variant.findMany({
    where: { businessId: owner.businessId }, include: { prices: true, product: { include: { category: true } } }, orderBy: { sku: "asc" },
  });
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load((await buildProductTemplate(makeT("id"), variants, ["Hijab"])) as unknown as ExcelJS.Buffer);
  const ws = wb.worksheets[0];
  assert.equal(ws.getRow(1).cellCount, 9); // tanpa kolom Jumlah
  const hitamRow = [...Array(ws.rowCount).keys()].map((i) => ws.getRow(i + 1)).find((r) => r.getCell(1).value === "PC-HTM")!;
  hitamRow.getCell(7).value = 99000;
  const n = ws.rowCount + 1;
  ws.getRow(n).values = ["", "Pashmina Plisket", "Hijab", "", "Soft Pink", "", 79000];
  ws.getRow(n + 1).values = ["", "Pashmina Plisket", "Hijab", "", "Soft Blue", "", 79000];
  const before = await qty("PC-HTM");
  const { rows, problems } = await parseStockFile(Buffer.from(await wb.xlsx.writeBuffer()), { products: true });
  assert.deepEqual(problems, []);
  const s = await importStock(db, owner, { mode: "PRODUCTS", rows });
  assert.equal(s.newProducts, 1);
  assert.equal(s.newVariants, 2);
  assert.equal(s.updatedPrices, 1);
  assert.equal(s.stockRows, 0);
  assert.equal(await qty("PC-HTM"), before);
  assert.equal((await db.variant.findUnique({ where: { id: hitam } }))!.priceIdr, 99000);
  const skus = (await db.variant.findMany({ where: { product: { name: "Pashmina Plisket" } } })).map((v) => v.sku).sort();
  assert.deepEqual(skus, ["PP-SBLU", "PP-SPIN"]);
  // File stok (dengan Jumlah) ditolak kalau kolom wajib produk tidak ada.
  const bad = new ExcelJS.Workbook();
  bad.addWorksheet("X").addRow(["SKU", "Jumlah"]);
  await assert.rejects(parseStockFile(Buffer.from(await bad.xlsx.writeBuffer()), { products: true }), ImportError);
});

test("import produk: kolom Brand memasang brand produk lama dan menolak brand ganda", async () => {
  const s = await importStock(db, owner, {
    mode: "PRODUCTS",
    rows: [row({ sku: "PC-HTM", brand: "naeema" }), row({ row: 3, sku: "PC-MOC", brand: "Naeema" }), row({ row: 4, name: "Pashmina Plisket", color: "Soft Pink", brand: "Titipan A" })],
  });
  assert.equal(s.updatedBrands, 2); // Pashmina Ceruty dan Pashmina Plisket
  assert.equal(await db.brand.count({ where: { businessId: owner.businessId } }), 2); // "naeema" dikenali sebagai Naeema
  const ceruty = await db.product.findFirst({ where: { name: "Pashmina Ceruty" }, include: { brand: true } });
  assert.equal(ceruty!.brand!.name, "Naeema");
  const plisket = await db.product.findFirst({ where: { name: "Pashmina Plisket" }, include: { brand: true } });
  assert.equal(plisket!.brand!.name, "Titipan A");
  // Brand kosong tidak mengubah apa-apa.
  const s2 = await importStock(db, owner, { mode: "PRODUCTS", rows: [row({ sku: "PC-HTM" })] });
  assert.equal(s2.updatedBrands, 0);
  await assert.rejects(
    importStock(db, owner, { mode: "PRODUCTS", rows: [row({ sku: "PC-HTM", brand: "A" }), row({ row: 3, sku: "PC-MOC", brand: "B" })] }),
    (e: unknown) => e instanceof ImportError && e.problems[0].row === 3,
  );
});
