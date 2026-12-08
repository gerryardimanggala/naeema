import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { ratesForDay } from "@/lib/rates";
import { PageHeader } from "@/components/ui";
import KasirForm from "./KasirForm";
import { fmtDate, jakartaDay } from "@/lib/time";
import { getT } from "@/lib/i18n";

export default async function KasirPage() {
  const t = await getT();
  const user = await requireUser();
  const bid = user.businessId;
  const today = jakartaDay();
  // Event yang selesai sampai 120 hari lalu ikut dikirim, supaya penjualan pameran bisa diinput susulan.
  const recent = new Date();
  recent.setDate(recent.getDate() - 120);
  const [locations, events, variants, wallets, rates, qrs] = await Promise.all([
    db.location.findMany({ where: { businessId: bid, active: true, type: { not: "EVENT" } }, orderBy: { id: "asc" } }),
    db.event.findMany({ where: { businessId: bid, endDate: { gte: recent } }, include: { location: true }, orderBy: { startDate: "asc" } }),
    db.variant.findMany({
      where: { businessId: bid, active: true, product: { active: true } },
      include: { product: true, prices: true, stocks: true },
      orderBy: [{ product: { name: "asc" } }, { sku: "asc" }],
    }),
    db.wallet.findMany({ where: { businessId: bid, active: true }, include: { owner: true }, orderBy: { name: "asc" } }),
    ratesForDay(db, bid, today),
    db.paymentQr.findMany({ where: { businessId: bid, active: true }, select: { id: true, name: true, currency: true, walletId: true, note: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageHeader title={t("Kasir")} desc={t("Catat penjualan: sumber, mata uang, dan siapa yang menerima uangnya.")} />
      <KasirForm
        userId={user.id}
        today={today}
        initialRates={rates.rates}
        qrs={qrs}
        locations={locations.map((l) => ({ id: l.id, name: l.name, type: l.type }))}
        events={events.filter((e) => e.location).map((e) => ({ id: e.id, name: e.name, currency: e.currency, locationId: e.location!.id, startDay: jakartaDay(e.startDate), endDay: jakartaDay(e.endDate), dates: `${fmtDate(e.startDate)} - ${fmtDate(e.endDate)}` }))}
        variants={variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          name: v.product.name,
          detail: [v.color, v.size].filter(Boolean).join(" / "),
          priceIdr: v.priceIdr,
          prices: Object.fromEntries(v.prices.map((p) => [p.currency, p.price])),
          stock: Object.fromEntries(v.stocks.map((s) => [s.locationId, s.qty])),
        }))}
        wallets={wallets.map((w) => ({ id: w.id, name: w.name, kind: w.kind, currency: w.currency, ownerId: w.ownerId }))}
      />
    </div>
  );
}
