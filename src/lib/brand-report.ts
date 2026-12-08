// Laporan per brand: penjualan, produk terlaris, dan stok.
// Sengaja tidak bergantung pada Next.js supaya bisa diuji langsung.
import type { PrismaClient } from "@prisma/client";
import { fromMinor } from "./money";

type Db = PrismaClient;

/** Filter penjualan. brandId: angka = satu brand, "none" = produk tanpa brand, kosong = semua. */
export type BrandFilter = {
  start: Date;
  end: Date;
  channel?: string;
  eventId?: number;
  marketplace?: string;
  brandId?: number | "none";
};

type SaleForItem = { currency: string; subtotal: number; total: number; rateToIdr: number };

/**
 * Nilai satu baris penjualan setelah diskon nota dibagi rata sesuai porsi,
 * dalam mata uang penjualan (satuan terkecil) dan setara rupiah dengan kurs yang dikunci saat transaksi.
 */
export function itemValue(item: { qty: number; price: number }, sale: SaleForItem) {
  const share = sale.subtotal > 0 ? sale.total / sale.subtotal : 1;
  const amount = Math.round(item.qty * item.price * share);
  const idr = sale.currency === "IDR" ? amount : Math.round(fromMinor(amount, sale.currency) * sale.rateToIdr);
  return { amount, idr };
}

export const NO_BRAND = 0;

type Agg = { qty: number; idr: number; sales: Set<number> };
const agg = (): Agg => ({ qty: 0, idr: 0, sales: new Set() });

export async function brandReport(db: Db, businessId: number, f: BrandFilter) {
  const saleWhere = {
    businessId,
    status: "PAID",
    date: { gte: f.start, lte: f.end },
    ...(f.channel ? { channel: f.channel } : {}),
    ...(f.eventId ? { eventId: f.eventId } : {}),
    ...(f.marketplace ? { marketplace: f.marketplace } : {}),
  };
  const productWhere =
    f.brandId === "none" ? { brandId: null } : typeof f.brandId === "number" ? { brandId: f.brandId } : {};
  const [brands, items, stocks, locations, allProducts] = await Promise.all([
    db.brand.findMany({ where: { businessId }, orderBy: { name: "asc" } }),
    db.saleItem.findMany({
      where: { sale: saleWhere, variant: { product: productWhere } },
      select: {
        qty: true,
        price: true,
        saleId: true,
        sale: { select: { currency: true, subtotal: true, total: true, rateToIdr: true, channel: true } },
        variant: { select: { id: true, sku: true, color: true, size: true, productId: true, product: { select: { name: true, brandId: true } } } },
      },
    }),
    db.stock.findMany({
      where: { variant: { businessId, product: productWhere } },
      select: {
        qty: true,
        locationId: true,
        variant: { select: { id: true, priceIdr: true, active: true, productId: true, product: { select: { name: true, brandId: true, active: true } } } },
      },
    }),
    db.location.findMany({ where: { businessId }, orderBy: { id: "asc" } }),
    db.product.findMany({ where: { businessId, ...productWhere }, select: { id: true, name: true, brandId: true, active: true } }),
  ]);
  const brandName = new Map(brands.map((b) => [b.id, b.name]));

  // Penjualan per brand, per produk, per varian, per sumber, per mata uang.
  const byBrand = new Map<number, Agg & { products: Set<number> }>();
  const byProduct = new Map<number, Agg & { name: string; brandId: number }>();
  const byVariant = new Map<number, Agg & { label: string; product: string }>();
  const byChannel = new Map<string, Agg>();
  const byCurrency = new Map<string, { amount: number; idr: number }>();
  const allSales = new Set<number>();
  for (const i of items) {
    const { amount, idr } = itemValue(i, i.sale);
    const bId = i.variant.product.brandId ?? NO_BRAND;
    const add = (a: Agg) => {
      a.qty += i.qty;
      a.idr += idr;
      a.sales.add(i.saleId);
    };
    let b = byBrand.get(bId);
    if (!b) byBrand.set(bId, (b = { ...agg(), products: new Set() }));
    add(b);
    b.products.add(i.variant.productId);
    let p = byProduct.get(i.variant.productId);
    if (!p) byProduct.set(i.variant.productId, (p = { ...agg(), name: i.variant.product.name, brandId: bId }));
    add(p);
    let v = byVariant.get(i.variant.id);
    if (!v) {
      const label = [i.variant.color, i.variant.size].filter(Boolean).join(" ") || i.variant.sku;
      byVariant.set(i.variant.id, (v = { ...agg(), label, product: i.variant.product.name }));
    }
    add(v);
    let c = byChannel.get(i.sale.channel);
    if (!c) byChannel.set(i.sale.channel, (c = agg()));
    add(c);
    const cur = byCurrency.get(i.sale.currency) ?? { amount: 0, idr: 0 };
    cur.amount += amount;
    cur.idr += idr;
    byCurrency.set(i.sale.currency, cur);
    allSales.add(i.saleId);
  }

  // Stok per brand dan per produk (semua lokasi, termasuk pameran). Nilai stok memakai harga jual IDR.
  const stockByBrand = new Map<number, { qty: number; valueIdr: number }>();
  const stockByProduct = new Map<number, { name: string; brandId: number; active: boolean; qty: number; valueIdr: number; byLocation: Map<number, number> }>();
  const usedLocations = new Set<number>();
  // Produk aktif yang belum pernah punya stok tetap tampil (stok 0).
  for (const p of allProducts) {
    if (p.active) stockByProduct.set(p.id, { name: p.name, brandId: p.brandId ?? NO_BRAND, active: true, qty: 0, valueIdr: 0, byLocation: new Map() });
  }
  for (const s of stocks) {
    const bId = s.variant.product.brandId ?? NO_BRAND;
    const sb = stockByBrand.get(bId) ?? { qty: 0, valueIdr: 0 };
    sb.qty += s.qty;
    sb.valueIdr += s.qty * s.variant.priceIdr;
    stockByBrand.set(bId, sb);
    let sp = stockByProduct.get(s.variant.productId);
    if (!sp) {
      sp = { name: s.variant.product.name, brandId: bId, active: s.variant.product.active, qty: 0, valueIdr: 0, byLocation: new Map() };
      stockByProduct.set(s.variant.productId, sp);
    }
    sp.qty += s.qty;
    sp.valueIdr += s.qty * s.variant.priceIdr;
    sp.byLocation.set(s.locationId, (sp.byLocation.get(s.locationId) ?? 0) + s.qty);
    if (s.qty !== 0) usedLocations.add(s.locationId);
  }

  const totalIdr = [...byBrand.values()].reduce((s, b) => s + b.idr, 0);
  const label = (id: number) => (id === NO_BRAND ? null : brandName.get(id) ?? "-");
  const brandIds = new Set([...byBrand.keys(), ...stockByBrand.keys()]);
  const brandRows = [...brandIds]
    .map((id) => {
      const b = byBrand.get(id);
      const st = stockByBrand.get(id);
      return {
        brandId: id,
        name: label(id),
        qty: b?.qty ?? 0,
        idr: b?.idr ?? 0,
        sales: b?.sales.size ?? 0,
        products: b?.products.size ?? 0,
        share: totalIdr ? (b?.idr ?? 0) / totalIdr : 0,
        stockQty: st?.qty ?? 0,
        stockValueIdr: st?.valueIdr ?? 0,
      };
    })
    .sort((a, b) => b.idr - a.idr || b.stockQty - a.stockQty);

  const products = [...byProduct.entries()]
    .map(([id, p]) => ({ productId: id, name: p.name, brand: label(p.brandId), qty: p.qty, idr: p.idr, sales: p.sales.size, stockQty: stockByProduct.get(id)?.qty ?? 0 }))
    .sort((a, b) => b.qty - a.qty || b.idr - a.idr);
  const variants = [...byVariant.entries()]
    .map(([id, v]) => ({ variantId: id, product: v.product, label: v.label, qty: v.qty, idr: v.idr }))
    .sort((a, b) => b.qty - a.qty || b.idr - a.idr);
  const soldQty = new Map(products.map((p) => [p.productId, p.qty]));
  const stock = [...stockByProduct.entries()]
    .map(([id, s]) => ({ productId: id, name: s.name, brand: label(s.brandId), active: s.active, qty: s.qty, valueIdr: s.valueIdr, sold: soldQty.get(id) ?? 0, byLocation: s.byLocation }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    brands,
    totalIdr,
    totalQty: [...byBrand.values()].reduce((s, b) => s + b.qty, 0),
    saleCount: allSales.size,
    brandRows,
    products,
    variants,
    channels: [...byChannel.entries()].map(([channel, c]) => ({ channel, qty: c.qty, idr: c.idr, sales: c.sales.size })).sort((a, b) => b.idr - a.idr),
    currencies: [...byCurrency.entries()].map(([currency, c]) => ({ currency, ...c })),
    stock,
    stockQty: stock.reduce((s, p) => s + p.qty, 0),
    stockValueIdr: stock.reduce((s, p) => s + p.valueIdr, 0),
    locations: locations.filter((l) => usedLocations.has(l.id)),
  };
}
