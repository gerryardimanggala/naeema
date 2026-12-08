// Dipanggil Vercel Cron setiap pagi (lihat vercel.json): simpan kurs MYR/SGD terbaru ke IDR.
// Vercel mengirim "Authorization: Bearer <CRON_SECRET>" bila variabel CRON_SECRET diisi.
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { refreshMarketRates } from "@/lib/rates";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const rates = await refreshMarketRates(db);
  const ok = Object.values(rates).every(Boolean);
  if (!ok) console.error("Gagal mengambil sebagian kurs", rates);
  return NextResponse.json({ ok, rates }, { status: ok ? 200 : 502 });
}
