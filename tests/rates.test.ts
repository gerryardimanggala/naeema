// Jalankan: TEST_DATABASE_URL=postgresql://... npm test
// Memakai database Postgres terpisah; SEMUA ISINYA DIHAPUS setiap tes berjalan.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
import { isDay, marketRate, ratesForDay, refreshMarketRates, RATE_MODE_KEY, type RateFetcher } from "../src/lib/rates";
import { jakartaDay, startOfDay } from "../src/lib/time";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Isi TEST_DATABASE_URL dengan database Postgres khusus tes.");
if (url === process.env.DATABASE_URL) throw new Error("TEST_DATABASE_URL tidak boleh sama dengan DATABASE_URL.");
const db = new PrismaClient({ datasourceUrl: url });

let bid: number;
const today = jakartaDay();

// Sumber palsu: kurs = 4000 + tanggal (MYR) / 12000 + tanggal (SGD); akhir pekan memakai Jumat.
const calls: string[] = [];
const fake: RateFetcher = async (currency, day) => {
  calls.push(`${currency}:${day}`);
  const d = new Date(`${day}T00:00:00Z`);
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() - 1);
  const date = d.toISOString().slice(0, 10);
  return { rate: (currency === "MYR" ? 4000 : 12000) + d.getUTCDate(), date };
};
const down: RateFetcher = async () => null;

before(async () => {
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url, DATABASE_URL_UNPOOLED: url }, stdio: "ignore" });
  const tables = await db.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  await db.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`);
  bid = (await db.business.create({ data: { name: "Naeema", slug: "naeema" } })).id;
});

test("isDay hanya menerima tanggal YYYY-MM-DD yang ada", () => {
  assert.ok(isDay("2026-12-08"));
  assert.ok(!isDay("2026-02-30"));
  assert.ok(!isDay("08-12-2026"));
  assert.ok(!isDay("2026-12-08T00:00"));
});

test("kurs tanggal lalu diambil sekali lalu disimpan; akhir pekan memakai hari kerja terakhir", async () => {
  calls.length = 0;
  const sat = await marketRate(db, "MYR", "2026-11-28", fake);
  assert.equal(sat?.rateDate, "2026-11-27");
  assert.equal(sat?.idrPerUnit, 4027);
  await marketRate(db, "MYR", "2026-11-28", fake);
  assert.deepEqual(calls, ["MYR:2026-11-28"]);
});

test("tanggal depan tidak diambil dari sumber", async () => {
  calls.length = 0;
  assert.equal(await marketRate(db, "MYR", "2999-01-01", fake), null);
  assert.equal(calls.length, 0);
});

test("sumber mati: pakai kurs pasar terakhir dalam 7 hari", async () => {
  const r = await marketRate(db, "MYR", "2026-12-01", down);
  assert.equal(r?.day, "2026-11-28");
  assert.equal(await marketRate(db, "SGD", "2026-12-01", down), null);
});

test("cron menimpa kurs hari ini dengan yang terbaru", async () => {
  await db.marketRate.upsert({
    where: { currency_day: { currency: "MYR", day: today } },
    create: { currency: "MYR", day: today, rateDate: today, idrPerUnit: 1 },
    update: { idrPerUnit: 1 },
  });
  const out = await refreshMarketRates(db, fake);
  assert.ok(out.MYR && out.SGD);
  const row = await db.marketRate.findUnique({ where: { currency_day: { currency: "MYR", day: today } } });
  assert.equal(row?.idrPerUnit, out.MYR!.rate);
});

test("mode otomatis (default): pakai kurs pasar; toko tanpa kurs manual tetap dapat kurs", async () => {
  const { mode, rates } = await ratesForDay(db, bid, "2026-11-28", fake);
  assert.equal(mode, "AUTO");
  assert.deepEqual(rates.MYR, { rate: 4027, source: "AUTO", rateDate: "2026-11-27" });
  assert.equal(rates.IDR.rate, 1);
});

test("mode manual: pakai kurs manual yang berlaku pada tanggal itu", async () => {
  await db.setting.create({ data: { businessId: bid, key: RATE_MODE_KEY, value: "MANUAL" } });
  await db.exchangeRate.create({ data: { businessId: bid, currency: "MYR", idrPerUnit: 3600, date: startOfDay("2026-11-01") } });
  await db.exchangeRate.create({ data: { businessId: bid, currency: "MYR", idrPerUnit: 3700, date: startOfDay("2026-12-01") } });
  assert.equal((await ratesForDay(db, bid, "2026-11-28", fake)).rates.MYR.rate, 3600);
  assert.equal((await ratesForDay(db, bid, "2026-12-02", fake)).rates.MYR.rate, 3700);
  // Sebelum kurs manual pertama: pakai isian paling awal.
  assert.equal((await ratesForDay(db, bid, "2026-10-01", fake)).rates.MYR.rate, 3600);
  // Belum ada kurs manual SGD: jatuh ke kurs otomatis.
  assert.equal((await ratesForDay(db, bid, "2026-11-28", fake)).rates.SGD.source, "AUTO");
});
