import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { formatMoney } from "@/lib/money";
import { createProduct, setProductsBrand } from "../actions";
import { Card, Flash, PageHeader, str, type SP } from "@/components/ui";
import { getT } from "@/lib/i18n";
import ProductImportForm from "./ProductImportForm";

export default async function ProdukPage({ searchParams }: { searchParams: SP }) {
  const t = await getT();
  const sp = await searchParams;
  const me = await requireAdmin();
  // Filter brand: ?brand=<id>, atau ?brand=none untuk produk tanpa brand.
  const brandParam = str(sp.brand) ?? "";
  const brandFilter = brandParam === "none" ? { brandId: null } : Number(brandParam) > 0 ? { brandId: Number(brandParam) } : {};
  const [products, categories, brands] = await Promise.all([
    db.product.findMany({
      where: { businessId: me.businessId, ...brandFilter },
      include: { category: true, brand: true, variants: { include: { prices: true, stocks: true } } },
      orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
    }),
    db.category.findMany({ where: { businessId: me.businessId, active: true }, orderBy: { name: "asc" } }),
    db.brand.findMany({ where: { businessId: me.businessId }, orderBy: { name: "asc" } }),
  ]);
  const activeBrands = brands.filter((b) => b.active);
  const back = brandParam ? `/produk?brand=${encodeURIComponent(brandParam)}` : "/produk";
  return (
    <div>
      <PageHeader title={t("Produk|menu")} desc={t("Produk, varian warna/ukuran, dan harga per mata uang.")} />
      <Flash ok={str(sp.ok)} error={str(sp.error)} />
      <Card title={t("Tambah produk")} className="mb-4">
        <form action={createProduct} className="grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="label">{t("Nama produk")}</label>
            <input name="name" className="input" required placeholder={t("mis. Pashmina Ceruty")} />
          </div>
          <div>
            <label className="label">{t("Kategori")}</label>
            <select name="categoryId" className="input" required>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {!categories.length && (
              <p className="mt-1 text-xs text-red-700">
                {t("Belum ada kategori.")} <Link href="/pengaturan#kategori" className="underline">{t("Tambah di Pengaturan")}</Link>.
              </p>
            )}
          </div>
          <div>
            <label className="label">{t("Brand (opsional)")}</label>
            <select name="brandId" className="input" defaultValue={Number(brandParam) > 0 ? brandParam : ""}>
              <option value="">{t("Tanpa brand")}</option>
              {activeBrands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            {!brands.length && (
              <p className="mt-1 text-xs text-neutral-500">
                <Link href="/pengaturan#brand" className="underline">{t("Tambah brand di Pengaturan")}</Link>
              </p>
            )}
          </div>
          <div>
            <label className="label">{t("Kode SKU dasar")}</label>
            <input name="skuBase" className="input" required placeholder={t("mis. PSC")} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">{t("Warna (pisahkan dengan koma)")}</label>
            <input name="colors" className="input" placeholder={t("Hitam, Mocca, Dusty Pink")} />
          </div>
          <div>
            <label className="label">{t("Ukuran (opsional, pisahkan dengan koma)")}</label>
            <input name="sizes" className="input" placeholder="S, M, L" />
          </div>
          <div>
            <label className="label">{t("Harga IDR")}</label>
            <input name="priceIdr" inputMode="decimal" className="input" required />
          </div>
          <div>
            <label className="label">{t("Harga MYR (opsional)")}</label>
            <input name="priceMyr" inputMode="decimal" className="input" />
          </div>
          <div>
            <label className="label">{t("Harga SGD (opsional)")}</label>
            <input name="priceSgd" inputMode="decimal" className="input" />
          </div>
          <div className="flex items-end">
            <button className="btn w-full">{t("Tambah")}</button>
          </div>
        </form>
        <p className="mt-2 text-xs text-neutral-500">{t("Satu varian dibuat untuk setiap kombinasi warna dan ukuran. Stok awal diisi lewat menu Stok → Barang masuk.")}</p>
      </Card>
      <Card title={t("Import produk dari Excel")} className="mb-4">
        <p className="mb-3 text-sm text-neutral-600">
          {t("Tambah atau perbarui banyak produk sekaligus. Unduh template, isi satu baris per varian (nama, kategori, brand, warna, ukuran, harga), lalu upload. Stok tidak berubah.")}
        </p>
        <div className="mb-3 flex flex-wrap gap-2">
          <a href="/stok/template?jenis=produk&kosong=1" className="btn-secondary">{t("Unduh template kosong")}</a>
          <a href="/stok/template?jenis=produk" className="btn-secondary">{t("Unduh template berisi produk sekarang")}</a>
        </div>
        <ProductImportForm />
      </Card>
      <form className="card mb-4 flex flex-wrap items-end gap-3">
        <div>
          <label className="label">{t("Brand")}</label>
          <select name="brand" defaultValue={brandParam} className="input">
            <option value="">{t("Semua brand")}</option>
            <option value="none">{t("Tanpa brand")}</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <button className="btn-secondary">{t("Tampilkan")}</button>
        {Number(brandParam) > 0 && (
          <Link href={`/laporan/brand?brand=${brandParam}`} className="btn-secondary">{t("Laporan brand ini")}</Link>
        )}
      </form>
      <Card>
        <form action={setProductsBrand}>
          <input type="hidden" name="back" value={back} />
          {brands.length > 0 && (
            <div className="mb-3 flex flex-wrap items-end gap-2 border-b border-neutral-200 pb-3">
              <div>
                <label className="label">{t("Pasang brand untuk produk yang dicentang")}</label>
                <select name="brandId" className="input">
                  {activeBrands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                  <option value="">{t("Hapus brand (tanpa brand)")}</option>
                </select>
              </div>
              <button className="btn-secondary">{t("Terapkan")}</button>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  {brands.length > 0 && <th className="w-6" />}
                  <th>{t("Produk")}</th>
                  <th>{t("Brand")}</th>
                  <th>{t("Kategori")}</th>
                  <th>{t("Varian")}</th>
                  <th className="num">{t("IDR")}</th>
                  <th className="num">{t("MYR")}</th>
                  <th className="num">{t("SGD")}</th>
                  <th className="num">{t("Total stok")}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const v0 = p.variants[0];
                  const price = (cur: string) => v0?.prices.find((x) => x.currency === cur);
                  return (
                    <tr key={p.id} className={p.active ? "" : "text-neutral-400"}>
                      {brands.length > 0 && (
                        <td>
                          <input type="checkbox" name="productIds" value={p.id} aria-label={p.name} />
                        </td>
                      )}
                      <td>
                        <Link href={`/produk/${p.id}`} className="font-medium underline">{p.name}</Link>
                      </td>
                      <td>{p.brand?.name ?? <span className="text-neutral-400">-</span>}</td>
                      <td>{p.category.name}</td>
                      <td className="text-xs">{p.variants.map((v) => [v.color, v.size].filter(Boolean).join(" ") || v.sku).join(", ")}</td>
                      <td className="num">{v0 ? formatMoney(v0.priceIdr, "IDR") : "-"}</td>
                      <td className="num">{price("MYR") ? formatMoney(price("MYR")!.price, "MYR") : "-"}</td>
                      <td className="num">{price("SGD") ? formatMoney(price("SGD")!.price, "SGD") : "-"}</td>
                      <td className="num">{p.variants.reduce((s, v) => s + v.stocks.reduce((a, b) => a + b.qty, 0), 0)}</td>
                    </tr>
                  );
                })}
                {!products.length && (
                  <tr>
                    <td colSpan={9} className="text-sm text-neutral-500">{t("Belum ada data.")}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </form>
      </Card>
    </div>
  );
}
