import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser, isAdmin } from "@/lib/session";
import { LOCATION_TYPES, STOCK_MOVE_TYPES } from "@/lib/constants";
import { stockAdjustAction, stockInAction, stockTransferAction } from "../actions";
import { Card, Flash, PageHeader, str, type SP } from "@/components/ui";
import { fmtDateTime } from "@/lib/time";
import { getT } from "@/lib/i18n";
import ImportForm from "./ImportForm";

export default async function StokPage({ searchParams }: { searchParams: SP }) {
  const t = await getT();
  const sp = await searchParams;
  const user = await requireUser();
  const bid = user.businessId;
  const admin = isAdmin(user);
  const tab = str(sp.tab) || "ringkas";
  const recent = new Date();
  recent.setDate(recent.getDate() - 30);
  const [locations, variants] = await Promise.all([
    db.location.findMany({
      where: { businessId: bid, active: true, OR: [{ type: { not: "EVENT" } }, { event: { endDate: { gte: recent } } }, { stocks: { some: { qty: { not: 0 } } } }] },
      include: { event: true },
      orderBy: { id: "asc" },
    }),
    db.variant.findMany({ where: { businessId: bid, active: true }, include: { product: true, stocks: true }, orderBy: [{ product: { name: "asc" } }, { sku: "asc" }] }),
  ]);
  const tabs: [string, string][] = [
    ["ringkas", "Stok per lokasi"],
    ...(admin ? ([["masuk", "Barang masuk"], ["import", "Import Excel"]] as [string, string][]) : []),
    ["pindah", "Pindah lokasi"],
    ...(admin ? ([["opname", "Stock opname"]] as [string, string][]) : []),
    ["riwayat", "Riwayat"],
  ];
  const qtyAt = (v: (typeof variants)[number], locId: number) => v.stocks.find((s) => s.locationId === locId)?.qty ?? 0;

  const variantInputs = (showLoc?: number) => (
    <div className="max-h-[480px] overflow-y-auto">
      <table className="tbl">
        <thead>
          <tr>
            <th>{t("Produk")}</th>
            {showLoc && <th className="num">{t("Stok asal")}</th>}
            <th className="num w-28">{t("Jumlah|qty")}</th>
          </tr>
        </thead>
        <tbody>
          {variants.map((v) => (
            <tr key={v.id}>
              <td>
                {v.product.name} <span className="text-neutral-500">{[v.color, v.size].filter(Boolean).join(" / ")}</span>
                <div className="text-xs text-neutral-500">{v.sku}</div>
              </td>
              {showLoc && <td className="num">{qtyAt(v, showLoc)}</td>}
              <td>
                <input type="number" min={0} name={`qty_${v.id}`} className="input text-right" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  let moves: Awaited<ReturnType<typeof loadMoves>> = [];
  if (tab === "riwayat") moves = await loadMoves(bid);

  return (
    <div>
      <PageHeader title={t("Stok")} desc={t("Stok per gudang, toko, dan booth pameran.")} />
      <Flash ok={str(sp.ok)} error={str(sp.error)} />
      <div className="mb-4 flex gap-1 overflow-x-auto">
        {tabs.map(([k, l]) => (
          <Link key={k} href={`/stok?tab=${k}`} className={tab === k ? "btn" : "btn-secondary"}>
            {t(l)}
          </Link>
        ))}
      </div>

      {tab === "ringkas" && (
        <Card>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>{t("Produk")}</th>
                  {locations.map((l) => (
                    <th key={l.id} className="num">
                      {l.name}
                      <div className="font-normal">{t(LOCATION_TYPES[l.type])}</div>
                    </th>
                  ))}
                  <th className="num">{t("Total")}</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((v) => {
                  const total = v.stocks.reduce((s, x) => s + x.qty, 0);
                  return (
                    <tr key={v.id}>
                      <td>
                        {v.product.name} <span className="text-neutral-500">{[v.color, v.size].filter(Boolean).join(" / ")}</span>
                        <div className="text-xs text-neutral-500">{v.sku}</div>
                      </td>
                      {locations.map((l) => {
                        const q = qtyAt(v, l.id);
                        return (
                          <td key={l.id} className={`num ${q < 0 ? "font-semibold text-red-700" : q === 0 ? "text-neutral-300" : ""}`}>
                            {q}
                          </td>
                        );
                      })}
                      <td className={`num font-medium ${total <= 5 ? "text-amber-700" : ""}`}>{total}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-neutral-500">{t("Angka merah = stok minus (terjual melebihi catatan stok). Cek dan lakukan stock opname.")}</p>
        </Card>
      )}

      {tab === "masuk" && admin && (
        <Card title={t("Catat barang masuk (produksi / restock)")}>
          <form action={stockInAction} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">{t("Masuk ke")}</label>
                <select name="locationId" className="input">
                  {locations.filter((l) => l.type !== "EVENT").map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">{t("Catatan")}</label>
                <input name="note" className="input" placeholder={t("mis. produksi batch Desember")} />
              </div>
            </div>
            {variantInputs()}
            <button className="btn">{t("Simpan barang masuk")}</button>
          </form>
        </Card>
      )}

      {tab === "import" && admin && (
        <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
          <Card title={t("1. Unduh template")}>
            <p className="text-sm text-neutral-600">
              {t("Template sudah berisi semua produk toko ini. Isi kolom Jumlah, tambahkan baris untuk produk baru, lalu simpan.")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href="/stok/template" className="btn">{t("Unduh template Excel")}</a>
              <a href="/stok/template?kosong=1" className="btn-secondary">{t("Template kosong")}</a>
            </div>
            <p className="mt-3 text-xs text-neutral-500">{t("Petunjuk lengkap ada di sheet Petunjuk di dalam file.")}</p>
          </Card>
          <Card title={t("2. Upload file")}>
            <ImportForm locations={locations.map((l) => ({ id: l.id, name: l.name }))} />
          </Card>
        </div>
      )}

      {tab === "pindah" && (
        <Card title={t("Pindah stok antar lokasi (mis. gudang → booth pameran)")}>
          <form method="get" className="mb-3 flex flex-wrap items-end gap-2">
            <input type="hidden" name="tab" value="pindah" />
            <div>
              <label className="label">{t("Lihat stok asal di")}</label>
              <select name="from" defaultValue={str(sp.from)} className="input">
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
            <button className="btn-secondary">{t("Ganti")}</button>
          </form>
          {(() => {
            const fromId = Number(str(sp.from)) || locations[0]?.id;
            return (
              <form action={stockTransferAction} className="space-y-3">
                <input type="hidden" name="fromLocationId" value={fromId} />
                <input type="hidden" name="back" value={`/stok?tab=pindah&from=${fromId}`} />
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="label">{t("Dari")}</label>
                    <div className="input bg-neutral-50">{locations.find((l) => l.id === fromId)?.name}</div>
                  </div>
                  <div>
                    <label className="label">{t("Ke")}</label>
                    <select name="toLocationId" className="input">
                      {locations.filter((l) => l.id !== fromId).map((l) => (
                        <option key={l.id} value={l.id}>{l.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">{t("Catatan")}</label>
                    <input name="note" className="input" />
                  </div>
                </div>
                {variantInputs(fromId)}
                <button className="btn">{t("Pindahkan")}</button>
              </form>
            );
          })()}
        </Card>
      )}

      {tab === "opname" && admin && (
        <Card title={t("Stock opname: isi jumlah fisik, sistem mencatat selisihnya")}>
          <form action={stockAdjustAction} className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="label">{t("Lokasi")}</label>
              <select name="locationId" className="input">
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">{t("Produk")}</label>
              <select name="variantId" className="input">
                {variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.sku} · {v.product.name} {[v.color, v.size].filter(Boolean).join(" / ")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{t("Jumlah fisik")}</label>
              <input name="countedQty" type="number" min={0} className="input" required />
            </div>
            <div className="sm:col-span-3">
              <label className="label">{t("Catatan")}</label>
              <input name="note" className="input" placeholder={t("mis. opname akhir bulan")} />
            </div>
            <div className="flex items-end">
              <button className="btn w-full">{t("Simpan")}</button>
            </div>
          </form>
        </Card>
      )}

      {tab === "riwayat" && (
        <Card title={t("200 mutasi stok terakhir")}>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>{t("Waktu")}</th>
                  <th>{t("Jenis")}</th>
                  <th>{t("Produk")}</th>
                  <th>{t("Dari → ke")}</th>
                  <th className="num">{t("Qty")}</th>
                  <th>{t("Oleh")}</th>
                </tr>
              </thead>
              <tbody>
                {moves.map((m) => (
                  <tr key={m.id}>
                    <td className="whitespace-nowrap">{fmtDateTime(m.createdAt)}</td>
                    <td>
                      {t(STOCK_MOVE_TYPES[m.type])}
                      {m.sale && (
                        <div className="text-xs">
                          <Link className="underline" href={`/penjualan/${m.sale.id}`}>{m.sale.number}</Link>
                        </div>
                      )}
                    </td>
                    <td>{m.variant.sku}</td>
                    <td className="text-xs">
                      {m.fromLocation?.name ?? "-"} → {m.toLocation?.name ?? "-"}
                    </td>
                    <td className="num">{m.qty}</td>
                    <td className="text-xs">
                      {m.user.name}
                      {m.note && <div className="text-neutral-500">{m.note}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function loadMoves(businessId: number) {
  return db.stockMove.findMany({
    where: { businessId },
    include: { variant: true, fromLocation: true, toLocation: true, user: true, sale: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}
