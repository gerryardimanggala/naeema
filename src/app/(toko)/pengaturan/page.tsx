import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { formatRate } from "@/lib/money";
import { CURRENCIES, LOCATION_TYPES, ROLES, WALLET_KINDS } from "@/lib/constants";
import { addRate, setRateMode, saveBusiness, saveCategory, saveBrand, createLocation, createPaymentQr, createUser, createWallet, deletePaymentQr, resetPin, saveReceiptSettings, togglePaymentQr, toggleUser, toggleWallet } from "../actions";
import { getReceiptSettings } from "@/lib/settings";
import { FOREIGN_CURRENCIES, marketRate, getRateMode } from "@/lib/rates";
import { Card, Flash, PageHeader, str, type SP } from "@/components/ui";
import { StoreLogo } from "@/components/brand";
import { LOGO_ACCEPT } from "@/lib/logo";
import { fmtDate, jakartaDay } from "@/lib/time";
import { getT } from "@/lib/i18n";

export default async function PengaturanPage({ searchParams }: { searchParams: SP }) {
  const t = await getT();
  const sp = await searchParams;
  const me = await requireAdmin();
  const bid = me.businessId;
  const [users, wallets, rates, locations] = await Promise.all([
    db.user.findMany({ where: { businessId: bid }, orderBy: { name: "asc" } }),
    db.wallet.findMany({ where: { businessId: bid }, include: { owner: true }, orderBy: [{ kind: "asc" }, { name: "asc" }] }),
    db.exchangeRate.findMany({ where: { businessId: bid }, orderBy: { date: "desc" }, take: 20 }),
    db.location.findMany({ where: { businessId: bid, type: { not: "EVENT" } }, orderBy: { id: "asc" } }),
  ]);
  const receipt = await getReceiptSettings(bid);
  const qrs = await db.paymentQr.findMany({ where: { businessId: bid }, select: { id: true, name: true, currency: true, active: true, note: true, wallet: { select: { name: true } } }, orderBy: [{ currency: "asc" }, { name: "asc" }] });
  const [business, categories, brands] = await Promise.all([
    db.business.findUniqueOrThrow({ where: { id: bid }, omit: { logo: true } }),
    db.category.findMany({ where: { businessId: bid }, include: { _count: { select: { products: true } } }, orderBy: { name: "asc" } }),
    db.brand.findMany({ where: { businessId: bid }, include: { _count: { select: { products: true } } }, orderBy: { name: "asc" } }),
  ]);
  const latest = CURRENCIES.filter((c) => c !== "IDR").map((c) => rates.find((r) => r.currency === c));
  const today = jakartaDay();
  const [rateMode, market] = await Promise.all([
    getRateMode(db, bid),
    Promise.all(FOREIGN_CURRENCIES.map(async (c) => ({ currency: c, row: await marketRate(db, c, today) }))),
  ]);
  return (
    <div>
      <PageHeader title={t("Pengaturan")} desc={t("Bisnis, kategori, brand, pengguna, dompet, kurs, dan lokasi stok.")} />
      <Flash ok={str(sp.ok)} error={str(sp.error)} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t("Bisnis")}>
          <form action={saveBusiness} className="flex flex-wrap items-end gap-3">
            <StoreLogo business={business} size={64} />
            <div className="min-w-[10rem] flex-1 space-y-2">
              <div>
                <label className="label">{t("Nama bisnis")}</label>
                <input name="name" defaultValue={business.name} className="input" required maxLength={80} disabled={me.role !== "OWNER"} />
              </div>
              {me.role === "OWNER" && (
                <div>
                  <label className="label">{business.logoAt ? t("Ganti logo") : t("Unggah logo")} {t("(PNG/JPG/WEBP, maks. 512 KB)")}</label>
                  <input name="logo" type="file" accept={LOGO_ACCEPT} className="input" />
                </div>
              )}
            </div>
            {me.role === "OWNER" && <button className="btn">{t("Simpan")}</button>}
          </form>
          <p className="mt-2 text-sm">
            {t("Kode toko:")} <b>{business.slug}</b>
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {t("Tim Anda memasukkan kode toko ini saat pertama kali masuk di perangkat baru. Logo dan nama bisnis tampil di halaman masuk, menu atas, dan struk (kalau nama toko di pengaturan struk dikosongkan).")}
          </p>
        </Card>

        <Card title={t("Kategori produk")}>
          <div id="kategori" className="space-y-2">
            {categories.map((c) => (
              <form key={c.id} action={saveCategory} className="flex items-center gap-2">
                <input type="hidden" name="id" value={c.id} />
                <input name="name" defaultValue={c.name} className="input flex-1" required maxLength={60} />
                <span className="w-16 text-right text-xs text-neutral-500">{t("{n} produk", { n: c._count.products })}</span>
                <label className="flex items-center gap-1 text-xs">
                  <input type="checkbox" name="active" defaultChecked={c.active} /> {t("aktif")}
                </label>
                <button className="btn-secondary">{t("Simpan")}</button>
              </form>
            ))}
            {!categories.length && <p className="text-sm text-neutral-500">{t("Belum ada kategori.")}</p>}
          </div>
          <form action={saveCategory} className="mt-3 flex items-end gap-2 border-t border-neutral-200 pt-3">
            <div className="flex-1">
              <label className="label">{t("Kategori baru")}</label>
              <input name="name" className="input" required maxLength={60} placeholder={t("mis. Hijab, Mukena, Aksesoris")} />
            </div>
            <button className="btn">{t("Tambah")}</button>
          </form>
          <p className="mt-2 text-xs text-neutral-500">{t("Kategori nonaktif tidak muncul saat menambah produk baru, tapi produk lama tetap tersimpan.")}</p>
        </Card>

        <Card title={t("Brand produk")}>
          <div id="brand" className="space-y-2">
            {brands.map((b) => (
              <form key={b.id} action={saveBrand} className="flex items-center gap-2">
                <input type="hidden" name="id" value={b.id} />
                <input name="name" defaultValue={b.name} className="input flex-1" required maxLength={60} />
                <Link href={`/produk?brand=${b.id}`} className="w-16 text-right text-xs text-neutral-500 underline">{t("{n} produk", { n: b._count.products })}</Link>
                <label className="flex items-center gap-1 text-xs">
                  <input type="checkbox" name="active" defaultChecked={b.active} /> {t("aktif")}
                </label>
                <button className="btn-secondary">{t("Simpan")}</button>
              </form>
            ))}
            {!brands.length && <p className="text-sm text-neutral-500">{t("Belum ada brand.")}</p>}
          </div>
          <form action={saveBrand} className="mt-3 flex items-end gap-2 border-t border-neutral-200 pt-3">
            <div className="flex-1">
              <label className="label">{t("Brand baru")}</label>
              <input name="name" className="input" required maxLength={60} placeholder={t("mis. Naeema, brand titipan")} />
            </div>
            <button className="btn">{t("Tambah")}</button>
          </form>
          <p className="mt-2 text-xs text-neutral-500">{t("Brand opsional. Pasang brand di halaman produk, lalu lihat penjualan, produk terlaris, dan stok per brand di Laporan → Per brand.")}</p>
        </Card>

        <Card title={t("Kurs ke IDR")}>
          <form action={setRateMode} className="mb-3 space-y-2">
            <label className="flex items-start gap-2 text-sm">
              <input type="radio" name="mode" value="AUTO" defaultChecked={rateMode === "AUTO"} className="mt-1" />
              <span>
                <span className="font-medium">{t("Otomatis setiap hari")}</span>
                <span className="block text-xs text-neutral-500">{t("Kurs referensi ECB diambil tiap pagi. Input penjualan tanggal lalu memakai kurs tanggal itu.")}</span>
              </span>
            </label>
            <label className="flex items-start gap-2 text-sm">
              <input type="radio" name="mode" value="MANUAL" defaultChecked={rateMode === "MANUAL"} className="mt-1" />
              <span>
                <span className="font-medium">{t("Manual")}</span>
                <span className="block text-xs text-neutral-500">{t("Pakai kurs yang Anda isi di bawah, mis. kurs money changer di lokasi pameran.")}</span>
              </span>
            </label>
            <button className="btn-secondary">{t("Simpan sumber kurs")}</button>
          </form>

          <div className="mb-1 text-xs font-semibold text-neutral-600">{t("Kurs otomatis hari ini")}</div>
          <div className="mb-3 grid grid-cols-2 gap-2">
            {market.map(({ currency, row }) => (
              <div key={currency} className={`rounded-lg border p-3 ${rateMode === "AUTO" ? "border-neutral-900" : "border-neutral-200"}`}>
                <div className="text-xs text-neutral-500">1 {currency}</div>
                <div className="text-lg font-semibold">{row ? `Rp ${formatRate(row.idrPerUnit)}` : t("belum tersedia")}</div>
                {row && <div className="text-xs text-neutral-500">{t("ECB, {date}", { date: row.rateDate })}</div>}
              </div>
            ))}
          </div>

          <div className="mb-1 text-xs font-semibold text-neutral-600">{t("Kurs manual terakhir")}</div>
          <div className="mb-3 grid grid-cols-2 gap-2">
            {latest.map((r, i) => (
              <div key={i} className={`rounded-lg border p-3 ${rateMode === "MANUAL" ? "border-neutral-900" : "border-neutral-200"}`}>
                <div className="text-xs text-neutral-500">1 {r?.currency ?? CURRENCIES[i + 1]}</div>
                <div className="text-lg font-semibold">{r ? `Rp ${formatRate(r.idrPerUnit)}` : t("belum diisi")}</div>
                {r && <div className="text-xs text-neutral-500">{fmtDate(r.date)}</div>}
              </div>
            ))}
          </div>
          <form action={addRate} className="flex flex-wrap items-end gap-2">
            <div>
              <label className="label">{t("Mata uang")}</label>
              <select name="currency" className="input">
                {CURRENCIES.filter((c) => c !== "IDR").map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="label">{t("IDR per 1 unit")}</label>
              <input name="idrPerUnit" className="input" placeholder={t("mis. 3.650")} required />
            </div>
            <button className="btn">{t("Simpan kurs manual")}</button>
          </form>
          <p className="mt-2 text-xs text-neutral-500">{t("Kurs ini jadi usulan di kasir dan tetap bisa diubah per nota. Setiap nota menyimpan kursnya sendiri, jadi perubahan kurs tidak mengubah nota lama.")}</p>
        </Card>

        <Card title={t("QR pembayaran")}>
          <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {qrs.map((q) => (
              <div key={q.id} className={`rounded-lg border border-neutral-200 p-2 text-xs ${q.active ? "" : "opacity-50"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/qr/${q.id}`} alt={`QR ${q.name}`} className="mb-1 aspect-square w-full rounded bg-white object-contain" />
                <div className="font-medium">{q.name}</div>
                <div className="text-neutral-500">
                  {q.currency} · {t("masuk ke {name}", { name: q.wallet.name })}
                </div>
                {q.note && <div className="text-neutral-500">{q.note}</div>}
                <div className="mt-1 flex gap-3">
                  <form action={togglePaymentQr}>
                    <input type="hidden" name="id" value={q.id} />
                    <button className="underline">{q.active ? "nonaktifkan" : "aktifkan"}</button>
                  </form>
                  <form action={deletePaymentQr}>
                    <input type="hidden" name="id" value={q.id} />
                    <button className="text-red-700 underline">{t("hapus")}</button>
                  </form>
                </div>
              </div>
            ))}
          </div>
          <form action={createPaymentQr} className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">{t("Nama")}</label>
              <input name="name" className="input" required placeholder={t("mis. QRIS BCA, Touch 'n Go")} />
            </div>
            <div>
              <label className="label">{t("Uang masuk ke")}</label>
              <select name="walletId" className="input" required>
                {wallets.filter((w) => w.active).map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.currency})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">{t("Gambar QR (PNG/JPG, maks. 1 MB)")}</label>
              <input name="image" type="file" accept="image/png,image/jpeg,image/webp" required className="input" />
            </div>
            <div className="col-span-2">
              <label className="label">{t("Catatan untuk pembeli (opsional)")}</label>
              <input name="note" className="input" placeholder={t("mis. a.n. nama rekening")} />
            </div>
            <button className="btn col-span-2">{t("Tambah QR")}</button>
          </form>
          <p className="mt-2 text-xs text-neutral-500">{t("Mata uang QR mengikuti dompet penerimanya. Di kasir, QR yang muncul hanya yang sesuai mata uang penjualan.")}</p>
        </Card>

        <Card title={t("Struk (printer thermal)")}>
          <form action={saveReceiptSettings} className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <label className="label">{t("Nama toko di struk")}</label>
              <input name="storeName" defaultValue={receipt.storeName} className="input" />
            </div>
            <div className="col-span-2">
              <label className="label">{t("Alamat")}</label>
              <input name="address" defaultValue={receipt.address} className="input" />
            </div>
            <div>
              <label className="label">{t("Telepon / Instagram")}</label>
              <input name="phone" defaultValue={receipt.phone} className="input" />
            </div>
            <div>
              <label className="label">{t("Lebar kertas")}</label>
              <select name="paperWidth" defaultValue={receipt.paperWidth} className="input">
                <option value="58">{t("58 mm (32 karakter)")}</option>
                <option value="80">{t("80 mm (48 karakter)")}</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">{t("Pesan di bawah struk")}</label>
              <input name="footer" defaultValue={receipt.footer} className="input" />
            </div>
            <label className="col-span-2 flex items-center gap-2 text-sm">
              <input type="checkbox" name="showLogo" defaultChecked={receipt.showLogo !== "0"} /> {t("Cetak logo toko di atas struk")}
              {!business.logoAt && <span className="text-xs text-neutral-500">{t("(unggah logo dulu di bagian Bisnis)")}</span>}
            </label>
            <button className="btn col-span-2">{t("Simpan pengaturan struk")}</button>
          </form>
        </Card>

        <Card title={t("Lokasi stok")}>
          <ul className="mb-3 text-sm">
            {locations.map((l) => (
              <li key={l.id} className="flex justify-between border-b border-neutral-100 py-1.5">
                <span>{l.name}</span>
                <span className="badge">{t(LOCATION_TYPES[l.type])}</span>
              </li>
            ))}
          </ul>
          <form action={createLocation} className="flex flex-wrap items-end gap-2">
            <div className="flex-1">
              <label className="label">{t("Nama lokasi")}</label>
              <input name="name" className="input" required />
            </div>
            <div>
              <label className="label">{t("Tipe")}</label>
              <select name="type" className="input">
                {Object.entries(LOCATION_TYPES).filter(([k]) => k !== "EVENT").map(([k, l]) => (
                  <option key={k} value={k}>{t(l)}</option>
                ))}
              </select>
            </div>
            <button className="btn">{t("Tambah")}</button>
          </form>
          <p className="mt-2 text-xs text-neutral-500">{t("Lokasi booth pameran dibuat otomatis saat membuat event.")}</p>
        </Card>

        <Card title={t("Pengguna")}>
          <table className="tbl mb-3">
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className={u.active ? "" : "text-neutral-400"}>
                  <td>{u.name}</td>
                  <td>{t(ROLES[u.role])}</td>
                  <td>
                    {(u.role !== "OWNER" || me.role === "OWNER") && (
                      <form action={resetPin} className="flex gap-1">
                        <input type="hidden" name="id" value={u.id} />
                        <input name="pin" type="password" inputMode="numeric" pattern="[0-9]{4,8}" maxLength={8} required placeholder={t("PIN baru")} className="input w-24 px-2 py-1 text-xs" />
                        <button className="text-xs underline">{t("ganti PIN")}</button>
                      </form>
                    )}
                  </td>
                  <td className="text-right">
                    {u.id !== me.id && (
                      <form action={toggleUser}>
                        <input type="hidden" name="id" value={u.id} />
                        <button className="text-xs underline">{u.active ? t("nonaktifkan") : t("aktifkan")}</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <form action={createUser} className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">{t("Nama")}</label>
              <input name="name" className="input" required />
            </div>
            <div>
              <label className="label">{t("Peran")}</label>
              <select name="role" className="input" defaultValue="STAFF">
                {Object.entries(ROLES).map(([k, l]) => (
                  <option key={k} value={k}>{t(l)}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">{t("PIN awal (4-8 angka, beri tahu orangnya)")}</label>
              <input name="pin" type="password" inputMode="numeric" pattern="[0-9]{4,8}" maxLength={8} required className="input" />
            </div>
            <div className="col-span-2 flex flex-wrap gap-3 text-sm">
              <span className="text-xs text-neutral-500">{t("Buatkan dompet kas:")}</span>
              {CURRENCIES.map((c) => (
                <label key={c} className="flex items-center gap-1">
                  <input type="checkbox" name={`wallet_${c}`} defaultChecked={c === "IDR"} /> {c}
                </label>
              ))}
            </div>
            <button className="btn col-span-2">{t("Tambah pengguna")}</button>
          </form>
        </Card>

        <Card title={t("Dompet & rekening")}>
          <table className="tbl mb-3">
            <tbody>
              {wallets.map((w) => (
                <tr key={w.id} className={w.active ? "" : "text-neutral-400"}>
                  <td>
                    {w.name}
                    <div className="text-xs text-neutral-500">
                      {t(WALLET_KINDS[w.kind])}
                      {w.owner && ` · ${w.owner.name}`}
                    </div>
                  </td>
                  <td>{w.currency}</td>
                  <td className="text-right">
                    <form action={toggleWallet}>
                      <input type="hidden" name="id" value={w.id} />
                      <button className="text-xs underline">{w.active ? t("nonaktifkan") : t("aktifkan")}</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <form action={createWallet} className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <label className="label">{t("Nama")}</label>
              <input name="name" className="input" required placeholder={t("mis. Rekening Mandiri")} />
            </div>
            <div>
              <label className="label">{t("Jenis")}</label>
              <select name="kind" className="input">
                {Object.entries(WALLET_KINDS).map(([k, l]) => (
                  <option key={k} value={k}>{t(l)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{t("Mata uang")}</label>
              <select name="currency" className="input">
                {CURRENCIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">{t('Pemegang (untuk jenis "dipegang orang")')}</label>
              <select name="ownerId" className="input">
                <option value="">-</option>
                {users.filter((u) => u.active).map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <button className="btn col-span-2">{t("Tambah dompet")}</button>
          </form>
        </Card>
      </div>
    </div>
  );
}
