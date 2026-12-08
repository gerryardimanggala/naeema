// Kurs ke IDR: otomatis dari kurs referensi ECB (lewat api.frankfurter.dev, gratis, tanpa API key)
// atau manual per toko. Sengaja tidak bergantung pada Next.js supaya bisa diuji langsung.
//
// - Kurs pasar (MarketRate) disimpan sekali per mata uang per hari dan dipakai bersama semua toko.
//   Cron mengisi kurs hari ini setiap pagi; tanggal lalu diambil saat pertama kali dibutuhkan.
// - Tiap toko memilih mode: AUTO (default, pakai kurs pasar) atau MANUAL (pakai kurs yang diisi sendiri).
// - Kurs di kasir hanya usulan: tetap bisa diubah, dan setiap nota menyimpan kursnya sendiri.
import type { PrismaClient } from "@prisma/client";
import { CURRENCIES } from "./constants";
import { endOfDay, jakartaDay, startOfDay } from "./time";

type Db = PrismaClient;

export const RATE_MODE_KEY = "rate.mode";
export type RateMode = "AUTO" | "MANUAL";
export type RateInfo = { rate: number; source: "AUTO" | "MANUAL" | "NONE"; rateDate: string | null };
export const FOREIGN_CURRENCIES: string[] = CURRENCIES.filter((c) => c !== "IDR");

/** Ambil kurs IDR per 1 unit `currency` untuk tanggal `day` (sumber mengembalikan hari kerja terakhir sampai tanggal itu). */
export type RateFetcher = (currency: string, day: string) => Promise<{ rate: number; date: string } | null>;

export const frankfurter: RateFetcher = async (currency, day) => {
  try {
    const res = await fetch(`https://api.frankfurter.dev/v1/${day}?base=${encodeURIComponent(currency)}&symbols=IDR`, {
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { date?: unknown; rates?: { IDR?: unknown } };
    const rate = Number(j?.rates?.IDR);
    if (!(rate > 0) || typeof j.date !== "string" || !isDay(j.date)) return null;
    return { rate, date: j.date };
  } catch {
    return null;
  }
};

/** Format YYYY-MM-DD dan tanggalnya benar-benar ada. */
export function isDay(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function addDays(day: string, n: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Supaya halaman tidak menunggu berulang kali saat sumber kurs sedang tidak bisa dihubungi.
const failedAt = new Map<string, number>();
const RETRY_MS = 10 * 60 * 1000;

/** Kurs pasar untuk satu hari: dari database, atau diambil dari sumber lalu disimpan. */
export async function marketRate(db: Db, currency: string, day: string, fetcher: RateFetcher = frankfurter) {
  if (currency === "IDR" || !isDay(day)) return null;
  const row = await db.marketRate.findUnique({ where: { currency_day: { currency, day } } });
  if (row) return row;
  if (day <= jakartaDay()) {
    const key = `${currency}:${day}`;
    const last = failedAt.get(key);
    if (!last || Date.now() - last > RETRY_MS) {
      const got = await fetcher(currency, day);
      if (got) {
        failedAt.delete(key);
        return db.marketRate.upsert({
          where: { currency_day: { currency, day } },
          create: { currency, day, rateDate: got.date, idrPerUnit: got.rate },
          update: {},
        });
      }
      failedAt.set(key, Date.now());
    }
  }
  // Sumber tidak bisa dihubungi: pakai kurs pasar terakhir dalam 7 hari sebelumnya.
  return db.marketRate.findFirst({ where: { currency, day: { lte: day, gte: addDays(day, -7) } }, orderBy: { day: "desc" } });
}

/** Cron harian: ambil kurs terbaru semua mata uang asing untuk hari ini (menimpa yang sudah ada). */
export async function refreshMarketRates(db: Db, fetcher: RateFetcher = frankfurter, day = jakartaDay()) {
  const out: Record<string, { rate: number; rateDate: string } | null> = {};
  for (const currency of FOREIGN_CURRENCIES) {
    const got = await fetcher(currency, day);
    if (!got) {
      out[currency] = null;
      continue;
    }
    await db.marketRate.upsert({
      where: { currency_day: { currency, day } },
      create: { currency, day, rateDate: got.date, idrPerUnit: got.rate },
      update: { rateDate: got.date, idrPerUnit: got.rate },
    });
    out[currency] = { rate: got.rate, rateDate: got.date };
  }
  return out;
}

export async function getRateMode(db: Db, businessId: number): Promise<RateMode> {
  const s = await db.setting.findUnique({ where: { businessId_key: { businessId, key: RATE_MODE_KEY } } });
  return s?.value === "MANUAL" ? "MANUAL" : "AUTO";
}

/** Kurs manual toko yang berlaku pada `day`: isian terakhir sampai hari itu, atau isian paling awal kalau belum ada. */
export async function manualRate(db: Db, businessId: number, currency: string, day: string) {
  return (
    (await db.exchangeRate.findFirst({ where: { businessId, currency, date: { lte: endOfDay(day) } }, orderBy: { date: "desc" } })) ??
    (await db.exchangeRate.findFirst({ where: { businessId, currency, date: { gte: startOfDay(day) } }, orderBy: { date: "asc" } }))
  );
}

/** Usulan kurs semua mata uang untuk satu toko pada satu tanggal (WIB). */
export async function ratesForDay(db: Db, businessId: number, day: string = jakartaDay(), fetcher: RateFetcher = frankfurter) {
  const mode = await getRateMode(db, businessId);
  const out: Record<string, RateInfo> = { IDR: { rate: 1, source: "AUTO", rateDate: day } };
  await Promise.all(
    FOREIGN_CURRENCIES.map(async (currency) => {
      const auto = async (): Promise<RateInfo | null> => {
        const m = await marketRate(db, currency, day, fetcher);
        return m ? { rate: m.idrPerUnit, source: "AUTO", rateDate: m.rateDate } : null;
      };
      const manual = async (): Promise<RateInfo | null> => {
        const m = await manualRate(db, businessId, currency, day);
        return m ? { rate: m.idrPerUnit, source: "MANUAL", rateDate: jakartaDay(m.date) } : null;
      };
      out[currency] =
        (mode === "AUTO" ? (await auto()) ?? (await manual()) : (await manual()) ?? (await auto())) ?? { rate: 0, source: "NONE", rateDate: null };
    }),
  );
  return { mode, rates: out };
}
