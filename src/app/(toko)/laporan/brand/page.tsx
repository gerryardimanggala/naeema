import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { dayRange, isoDate } from "@/lib/reports";
import { brandReport, NO_BRAND } from "@/lib/brand-report";
import { formatMoney } from "@/lib/money";
import { fmtDate } from "@/lib/time";
import { CHANNELS, MARKETPLACES } from "@/lib/constants";
import { Card, PageHeader, Stat, str, type SP } from "@/components/ui";
import { getT } from "@/lib/i18n";

const pct = (x: number) => `${(x * 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="mt-1 h-1.5 rounded bg-neutral-100">
      <div className="h-1.5 rounded bg-neutral-800" style={{ width: `${max > 0 ? Math.max(0, (value / max) * 100) : 0}%` }} />
    </div>
  );
}

export default async function LaporanBrandPage({ searchParams }: { searchParams: SP }) {
  const t = await getT();
  const me = await requireAdmin();
  const bid = me.businessId;
  const sp = await searchParams;
  const { start, end } = dayRange(str(sp.from), str(sp.to));
  const channel = CHANNELS[str(sp.channel) ?? ""] ? str(sp.channel)! : "";
  const marketplace = channel === "MARKETPLACE" && MARKETPLACES[str(sp.marketplace) ?? ""] ? str(sp.marketplace)! : "";
  const eventId = Number(str(sp.event)) || 0;
  const brandParam = str(sp.brand) ?? "";
  const brandId: number | "none" | undefined = brandParam === "none" ? "none" : Number(brandParam) > 0 ? Number(brandParam) : undefined;

  const [r, events] = await Promise.all([
    brandReport(db, bid, { start, end, channel: channel || undefined, marketplace: marketplace || undefined, eventId: eventId || undefined, brandId }),
    db.event.findMany({ where: { businessId: bid }, orderBy: { startDate: "desc" } }),
  ]);
  const brand = typeof brandId === "number" ? r.brands.find((b) => b.id === brandId) : undefined;
  const brandLabel = brandId === "none" ? t("Tanpa brand") : brand?.name;
  const single = brandId !== undefined;
  const noBrand = t("Tanpa brand");

  // Tautan yang mempertahankan filter periode/sumber/event.
  const base = new URLSearchParams({ from: isoDate(start), to: isoDate(end) });
  if (channel) base.set("channel", channel);
  if (marketplace) base.set("marketplace", marketplace);
  if (eventId) base.set("event", String(eventId));
  const withBrand = (id: number) => {
    const q = new URLSearchParams(base);
    q.set("brand", id === NO_BRAND ? "none" : String(id));
    return `/laporan/brand?${q}`;
  };
  const filterDesc = [
    `${fmtDate(start)} - ${fmtDate(end)}`,
    channel ? t(CHANNELS[channel]) : t("semua sumber"),
    marketplace ? t(MARKETPLACES[marketplace]) : "",
    eventId ? events.find((e) => e.id === eventId)?.name ?? "" : "",
  ].filter(Boolean).join(" · ");

  const maxBrand = Math.max(1, ...r.brandRows.map((b) => b.idr));
  const maxProduct = Math.max(1, ...r.products.map((p) => p.qty));

  return (
    <div>
      <PageHeader
        title={brandLabel ? t("Laporan brand {name}", { name: brandLabel }) : t("Laporan per brand")}
        desc={`${filterDesc} · ${t("nilai disetarakan ke IDR dengan kurs saat transaksi")}`}
      >
        {single && <Link href={`/laporan/brand?${base}`} className="btn-secondary">{t("Semua brand")}</Link>}
        <Link href={`/laporan/brand/export?${new URLSearchParams([...base, ...(brandParam ? [["brand", brandParam]] : [])])}`} className="btn-secondary">{t("Unduh CSV per barang")}</Link>
        <Link href={`/laporan?from=${isoDate(start)}&to=${isoDate(end)}`} className="btn-secondary">{t("Laporan umum")}</Link>
      </PageHeader>

      <form className="card mb-4 flex flex-wrap items-end gap-3">
        <div>
          <label className="label">{t("Dari")}</label>
          <input type="date" name="from" defaultValue={isoDate(start)} className="input" />
        </div>
        <div>
          <label className="label">{t("Sampai")}</label>
          <input type="date" name="to" defaultValue={isoDate(end)} className="input" />
        </div>
        <div>
          <label className="label">{t("Brand")}</label>
          <select name="brand" defaultValue={brandParam} className="input">
            <option value="">{t("Semua brand")}</option>
            {r.brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
            <option value="none">{t("Tanpa brand")}</option>
          </select>
        </div>
        <div>
          <label className="label">{t("Sumber penjualan")}</label>
          <select name="channel" defaultValue={channel} className="input">
            <option value="">{t("Semua sumber")}</option>
            {Object.entries(CHANNELS).map(([k, v]) => (
              <option key={k} value={k}>{t(v)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{t("Marketplace")}</label>
          <select name="marketplace" defaultValue={marketplace} className="input">
            <option value="">{t("Semua marketplace")}</option>
            {Object.entries(MARKETPLACES).map(([k, v]) => (
              <option key={k} value={k}>{t(v)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{t("Pameran / event")}</label>
          <select name="event" defaultValue={eventId || ""} className="input">
            <option value="">{t("Semua event")}</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
        </div>
        <button className="btn-secondary">{t("Tampilkan")}</button>
      </form>
      {!r.brands.length && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
          {t("Belum ada brand.")} <Link href="/pengaturan#brand" className="underline">{t("Tambah brand di Pengaturan")}</Link>
          {", "}
          {t("lalu pasang di produk (bisa sekaligus banyak lewat menu Produk atau import Excel).")}
        </p>
      )}

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("Penjualan")} value={formatMoney(r.totalIdr, "IDR")} sub={t("{n} nota", { n: r.saleCount })} />
        <Stat label={t("Qty terjual")} value={r.totalQty.toLocaleString("id-ID")} sub={t("{n} produk", { n: r.products.length })} />
        <Stat label={t("Stok saat ini")} value={r.stockQty.toLocaleString("id-ID")} sub={t("semua lokasi")} />
        <Stat label={t("Nilai stok (harga jual)")} value={formatMoney(r.stockValueIdr, "IDR")} sub={t("harga IDR × stok")} />
      </div>

      {!single && (
        <Card title={t("Penjualan dan stok per brand")} className="mb-4">
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>{t("Brand")}</th>
                  <th className="num">{t("Nota")}</th>
                  <th className="num">{t("Qty")}</th>
                  <th className="num">{t("≈ IDR")}</th>
                  <th className="num">{t("Porsi")}</th>
                  <th className="num">{t("Stok")}</th>
                  <th className="num">{t("Nilai stok")}</th>
                </tr>
              </thead>
              <tbody>
                {r.brandRows.map((b) => (
                  <tr key={b.brandId}>
                    <td className="min-w-40">
                      <Link href={withBrand(b.brandId)} className="font-medium underline">{b.name ?? noBrand}</Link>
                      <Bar value={b.idr} max={maxBrand} />
                    </td>
                    <td className="num">{b.sales}</td>
                    <td className="num">{b.qty}</td>
                    <td className="num">{formatMoney(b.idr, "IDR")}</td>
                    <td className="num">{pct(b.share)}</td>
                    <td className="num">{b.stockQty}</td>
                    <td className="num">{formatMoney(b.stockValueIdr, "IDR")}</td>
                  </tr>
                ))}
                {!r.brandRows.length && (
                  <tr>
                    <td colSpan={7} className="text-sm text-neutral-500">{t("Belum ada data.")}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-neutral-500">{t("Satu nota bisa berisi beberapa brand, jadi jumlah nota per brand bisa lebih dari total nota.")}</p>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={single ? t("Produk terlaris") : t("Produk terlaris semua brand")}>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t("Produk")}</th>
                  <th className="num">{t("Qty")}</th>
                  <th className="num">{t("≈ IDR")}</th>
                  <th className="num">{t("Stok")}</th>
                </tr>
              </thead>
              <tbody>
                {r.products.slice(0, 20).map((p, i) => (
                  <tr key={p.productId}>
                    <td className="text-neutral-500">{i + 1}</td>
                    <td className="min-w-40">
                      <Link href={`/produk/${p.productId}`} className="underline">{p.name}</Link>
                      {!single && <div className="text-xs text-neutral-500">{p.brand ?? noBrand}</div>}
                      <Bar value={p.qty} max={maxProduct} />
                    </td>
                    <td className="num">{p.qty}</td>
                    <td className="num">{formatMoney(p.idr, "IDR")}</td>
                    <td className={`num ${p.stockQty <= 0 ? "text-red-700" : ""}`}>{p.stockQty}</td>
                  </tr>
                ))}
                {!r.products.length && (
                  <tr>
                    <td colSpan={5} className="text-sm text-neutral-500">{t("Belum ada penjualan pada periode ini.")}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card title={t("Varian terlaris (warna/ukuran)")}>
            <table className="tbl">
              <thead>
                <tr>
                  <th>{t("Produk")}</th>
                  <th>{t("Varian")}</th>
                  <th className="num">{t("Qty")}</th>
                  <th className="num">{t("≈ IDR")}</th>
                </tr>
              </thead>
              <tbody>
                {r.variants.slice(0, 10).map((v) => (
                  <tr key={v.variantId}>
                    <td>{v.product}</td>
                    <td>{v.label}</td>
                    <td className="num">{v.qty}</td>
                    <td className="num">{formatMoney(v.idr, "IDR")}</td>
                  </tr>
                ))}
                {!r.variants.length && (
                  <tr>
                    <td colSpan={4} className="text-sm text-neutral-500">{t("Belum ada data.")}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
          <Card title={t("Per sumber penjualan")}>
            <table className="tbl">
              <tbody>
                {r.channels.map((c) => (
                  <tr key={c.channel}>
                    <td>{t(CHANNELS[c.channel] ?? c.channel)}</td>
                    <td className="num text-neutral-500">{t("{n} nota", { n: c.sales })}</td>
                    <td className="num">{t("{n} pcs", { n: c.qty })}</td>
                    <td className="num">{formatMoney(c.idr, "IDR")}</td>
                  </tr>
                ))}
                {!r.channels.length && (
                  <tr>
                    <td className="text-sm text-neutral-500">{t("Belum ada data.")}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
          <Card title={t("Per mata uang")}>
            <table className="tbl">
              <tbody>
                {r.currencies.map((c) => (
                  <tr key={c.currency}>
                    <td>{c.currency}</td>
                    <td className="num">{formatMoney(c.amount, c.currency)}</td>
                    <td className="num text-neutral-500">{formatMoney(c.idr, "IDR")}</td>
                  </tr>
                ))}
                {!r.currencies.length && (
                  <tr>
                    <td className="text-sm text-neutral-500">{t("Belum ada data.")}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
      </div>

      <Card title={brandLabel ? t("Stok produk {name}", { name: brandLabel }) : t("Stok produk per lokasi")} className="mt-4">
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("Produk")}</th>
                {!single && <th>{t("Brand")}</th>}
                {r.locations.map((l) => (
                  <th key={l.id} className="num">{l.name}</th>
                ))}
                <th className="num">{t("Total stok")}</th>
                <th className="num">{t("Terjual (periode)")}</th>
              </tr>
            </thead>
            <tbody>
              {r.stock.map((p) => (
                <tr key={p.productId} className={p.active ? "" : "text-neutral-400"}>
                  <td>
                    <Link href={`/produk/${p.productId}`} className="underline">{p.name}</Link>
                  </td>
                  {!single && <td>{p.brand ?? noBrand}</td>}
                  {r.locations.map((l) => (
                    <td key={l.id} className="num">{p.byLocation.get(l.id) || "-"}</td>
                  ))}
                  <td className={`num font-medium ${p.qty <= 0 ? "text-red-700" : ""}`}>{p.qty}</td>
                  <td className="num">{p.sold}</td>
                </tr>
              ))}
              {!r.stock.length && (
                <tr>
                  <td colSpan={4 + r.locations.length} className="text-sm text-neutral-500">{t("Belum ada stok.")}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-neutral-500">{t("Stok adalah posisi saat ini (tidak ikut filter tanggal). Merah = stok habis.")}</p>
      </Card>
    </div>
  );
}
