import { db } from "@/lib/db";
import { getCurrentUser, isAdmin } from "@/lib/session";
import { getT } from "@/lib/i18n";
import { buildProductTemplate, buildStockTemplate } from "@/lib/stock-import";

/**
 * Template Excel import stok, sudah terisi produk toko ini. ?kosong=1 untuk template tanpa produk,
 * ?jenis=produk untuk template import produk (tanpa kolom Jumlah).
 */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || !isAdmin(user)) return new Response("Tidak diizinkan", { status: 403 });
  const t = await getT();
  const params = new URL(req.url).searchParams;
  const blank = params.get("kosong") === "1";
  const products = params.get("jenis") === "produk";
  const [variants, categories, brands] = await Promise.all([
    blank
      ? []
      : db.variant.findMany({
          where: { businessId: user.businessId, active: true, product: { active: true } },
          include: { prices: true, product: { include: { category: true, brand: true } } },
          orderBy: [{ product: { name: "asc" } }, { sku: "asc" }],
        }),
    db.category.findMany({ where: { businessId: user.businessId, active: true }, orderBy: { name: "asc" } }),
    db.brand.findMany({ where: { businessId: user.businessId, active: true }, orderBy: { name: "asc" } }),
  ]);
  const file = await (products ? buildProductTemplate : buildStockTemplate)(t, variants, categories.map((c) => c.name), brands.map((b) => b.name));
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="template-${products ? "produk" : "stok"}-${user.business.slug}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
