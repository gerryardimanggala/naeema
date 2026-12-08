// Jalankan: TEST_DATABASE_URL=postgresql://... npm test
// Memakai database Postgres terpisah; SEMUA ISINYA DIHAPUS setiap tes berjalan.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
import { brandReport, itemValue, NO_BRAND } from "../src/lib/brand-report";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Isi TEST_DATABASE_URL dengan database Postgres khusus tes.");
if (url === process.env.DATABASE_URL) throw new Error("TEST_DATABASE_URL tidak boleh sama dengan DATABASE_URL.");
const db = new PrismaClient({ datasourceUrl: url });

let bid: number, naeema: number, eventId: number;
const range = { start: new Date("2026-12-01T00:00:00+07:00"), end: new Date("2026-12-31T23:59:59+07:00") };

before(async () => {
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url, DATABASE_URL_UNPOOLED: url }, stdio: "ignore" });
  const tables = await db.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  await db.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`);
  bid = (await db.business.create({ data: { name: "Naeema", slug: "naeema" } })).id;
  const user = await db.user.create({ data: { businessId: bid, name: "Owner", role: "OWNER" } });
  const gudang = (await db.location.create({ data: { businessId: bid, name: "Gudang", type: "WAREHOUSE" } })).id;
  const cat = (await db.category.create({ data: { businessId: bid, name: "Hijab" } })).id;
  naeema = (await db.brand.create({ data: { businessId: bid, name: "Naeema" } })).id;
  await db.brand.create({ data: { businessId: bid, name: "Brand Kosong" } });
  const mk = (name: string, brandId: number | null, sku: string) =>
    db.product.create({ data: { businessId: bid, name, categoryId: cat, brandId, variants: { create: { businessId: bid, sku, color: "Hitam", priceIdr: 100000 } } }, include: { variants: true } });
  const pash = (await mk("Pashmina", naeema, "P-HTM")).variants[0].id;
  const bergo = (await mk("Bergo", naeema, "B-HTM")).variants[0].id;
  const titip = (await mk("Titipan", null, "T-HTM")).variants[0].id;
  await mk("Mukena Baru", naeema, "M-HTM"); // belum pernah punya stok
  await db.stock.createMany({ data: [{ variantId: pash, locationId: gudang, qty: 10 }, { variantId: titip, locationId: gudang, qty: 4 }] });
  const ev = await db.event.create({ data: { businessId: bid, name: "Pameran KL", country: "MY", currency: "MYR", startDate: range.start, endDate: range.end } });
  eventId = ev.id;
  const wallet = (await db.wallet.create({ data: { businessId: bid, name: "Kas", kind: "PERSON", currency: "IDR" } })).id;
  let n = 0;
  const sale = (data: { channel: string; currency: string; rate: number; discount?: number; eventId?: number; items: [number, number, number][] }) => {
    const subtotal = data.items.reduce((s, [, q, p]) => s + q * p, 0);
    const total = subtotal - (data.discount ?? 0);
    return db.sale.create({
      data: {
        businessId: bid, number: `S${++n}`, date: new Date("2026-12-05T10:00:00+07:00"), channel: data.channel, eventId: data.eventId, locationId: gudang,
        cashierId: user.id, currency: data.currency, rateToIdr: data.rate, subtotal, discount: data.discount ?? 0, total,
        totalIdr: data.currency === "IDR" ? total : Math.round((total / 100) * data.rate),
        items: { create: data.items.map(([variantId, qty, price]) => ({ variantId, qty, price })) },
        payments: { create: { method: "CASH", amount: total, walletId: wallet } },
      },
    });
  };
  // Nota IDR dengan diskon 10% berisi brand Naeema dan produk tanpa brand.
  await sale({ channel: "OFFLINE", currency: "IDR", rate: 1, discount: 30000, items: [[pash, 2, 100000], [titip, 1, 100000]] });
  // Nota MYR di pameran: RM 40,00 x 1 dengan kurs 3.500.
  await sale({ channel: "EVENT", currency: "MYR", rate: 3500, eventId, items: [[bergo, 1, 4000]] });
});

test("nilai item: diskon nota dibagi rata dan kurs yang dikunci", () => {
  assert.deepEqual(itemValue({ qty: 2, price: 100000 }, { currency: "IDR", subtotal: 300000, total: 270000, rateToIdr: 1 }), { amount: 180000, idr: 180000 });
  assert.deepEqual(itemValue({ qty: 1, price: 4000 }, { currency: "MYR", subtotal: 4000, total: 4000, rateToIdr: 3500 }), { amount: 4000, idr: 140000 });
});

test("ringkasan semua brand: penjualan, porsi, dan stok", async () => {
  const r = await brandReport(db, bid, range);
  assert.equal(r.totalIdr, 270000 + 140000);
  assert.equal(r.saleCount, 2);
  const nae = r.brandRows.find((b) => b.brandId === naeema)!;
  assert.equal(nae.idr, 180000 + 140000);
  assert.equal(nae.qty, 3);
  assert.equal(nae.sales, 2);
  assert.equal(nae.stockQty, 10);
  assert.equal(nae.stockValueIdr, 1000000);
  const none = r.brandRows.find((b) => b.brandId === NO_BRAND)!;
  assert.equal(none.name, null);
  assert.equal(none.idr, 90000);
  assert.equal(none.stockQty, 4);
  assert.deepEqual(r.currencies.find((c) => c.currency === "MYR"), { currency: "MYR", amount: 4000, idr: 140000 });
});

test("satu brand: produk terlaris, stok termasuk produk tanpa stok, dan filter sumber/event", async () => {
  const r = await brandReport(db, bid, { ...range, brandId: naeema });
  assert.deepEqual(r.products.map((p) => [p.name, p.qty]), [["Pashmina", 2], ["Bergo", 1]]);
  assert.deepEqual(r.stock.map((s) => [s.name, s.qty, s.sold]), [["Bergo", 0, 1], ["Mukena Baru", 0, 0], ["Pashmina", 10, 2]]);
  const ev = await brandReport(db, bid, { ...range, brandId: naeema, eventId });
  assert.equal(ev.totalIdr, 140000);
  assert.deepEqual(ev.channels.map((c) => c.channel), ["EVENT"]);
  const off = await brandReport(db, bid, { ...range, channel: "OFFLINE", brandId: "none" });
  assert.equal(off.totalIdr, 90000);
  assert.deepEqual(off.products.map((p) => p.name), ["Titipan"]);
});
