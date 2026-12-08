import { db } from "@/lib/db";
import { getCurrentUser, isAdmin } from "@/lib/session";
import { dayRange } from "@/lib/reports";
import { itemValue } from "@/lib/brand-report";
import { fromMinor } from "@/lib/money";
import { jakartaDay } from "@/lib/time";
import { CHANNELS, MARKETPLACES } from "@/lib/constants";

function csv(v: unknown) {
  const s = v == null ? "" : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV per baris barang terjual (dengan brand), memakai filter yang sama dengan Laporan per brand. */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || !isAdmin(user)) return new Response("Tidak diizinkan", { status: 403 });
  const q = new URL(req.url).searchParams;
  const { start, end } = dayRange(q.get("from") ?? undefined, q.get("to") ?? undefined);
  const channel = CHANNELS[q.get("channel") ?? ""] ? q.get("channel")! : undefined;
  const marketplace = MARKETPLACES[q.get("marketplace") ?? ""] ? q.get("marketplace")! : undefined;
  const eventId = Number(q.get("event")) || undefined;
  const brand = q.get("brand") ?? "";
  const productWhere = brand === "none" ? { brandId: null } : Number(brand) > 0 ? { brandId: Number(brand) } : {};
  const items = await db.saleItem.findMany({
    where: {
      sale: { businessId: user.businessId, status: "PAID", date: { gte: start, lte: end }, channel, marketplace, eventId },
      variant: { product: productWhere },
    },
    include: { sale: { include: { event: true } }, variant: { include: { product: { include: { brand: true, category: true } } } } },
    orderBy: [{ sale: { date: "asc" } }, { id: "asc" }],
  });
  const header = ["nota", "tanggal", "sumber", "marketplace", "event", "brand", "kategori", "produk", "sku", "warna", "ukuran", "qty", "mata_uang", "harga_satuan", "nilai_setelah_diskon", "kurs_idr", "nilai_idr"];
  const rows = items.map((i) => {
    const s = i.sale;
    const p = i.variant.product;
    const v = itemValue(i, s);
    return [
      s.number, jakartaDay(s.date), CHANNELS[s.channel], s.marketplace ? MARKETPLACES[s.marketplace] : "", s.event?.name, p.brand?.name ?? "", p.category.name, p.name,
      i.variant.sku, i.variant.color, i.variant.size, i.qty, s.currency, fromMinor(i.price, s.currency), fromMinor(v.amount, s.currency), s.rateToIdr, v.idr,
    ];
  });
  const body = [header, ...rows].map((r) => r.map(csv).join(",")).join("\n");
  return new Response("﻿" + body, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="penjualan-per-brand-${user.business.slug}.csv"` },
  });
}
