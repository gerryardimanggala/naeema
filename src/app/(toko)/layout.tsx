import Link from "next/link";
import { getCurrentUser, isAdmin } from "@/lib/session";
import { logout } from "./actions";
import { MgPosLogo, StoreLogo } from "@/components/brand";
import { ROLES } from "@/lib/constants";
import Sidebar, { type NavGroup } from "./NavLinks";
import { getLang, getT } from "@/lib/i18n";
import LangSwitch from "@/components/LangSwitch";
import { businessSubscription } from "@/lib/platform";
import { isLocked } from "@/lib/subscription";
import { fmtDate } from "@/lib/time";
import { NOINDEX } from "@/lib/site";

// Halaman aplikasi toko (termasuk login dan daftar) tidak perlu muncul di hasil pencarian.
export const metadata = { robots: NOINDEX };

/** Panduan penggunaan (PDF) di public/panduan. Dibuka di tab baru dari menu toko. */
const GUIDE_URL = "/panduan/panduan-mg-pos.pdf";

export default async function TokoLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const lang = await getLang();
  const t = await getT();
  const sub = user ? await businessSubscription(user.business) : null;
  const locked = !!sub && isLocked(sub);
  const admin = !!user && isAdmin(user);
  // Menu dikelompokkan per kategori. Grup kosong (mis. Laporan untuk kasir) tidak ditampilkan.
  const raw: { title?: string; links: (string[] | false)[] }[] = locked
    ? [{ links: [["/langganan", "Langganan"]] }]
    : user
    ? [
        { links: [["/", "Ringkasan"]] },
        { title: "Penjualan|grup", links: [["/kasir", "Kasir"], ["/penjualan", "Riwayat penjualan"], ["/event", "Event|menu"]] },
        { title: "Produk & stok", links: [admin && ["/produk", "Produk|menu"], ["/stok", "Stok"]] },
        { title: "Keuangan", links: [["/kas", "Kas"], ["/pengeluaran", "Pengeluaran"]] },
        { title: "Laporan", links: [admin && ["/laporan", "Laporan penjualan"], admin && ["/laporan/brand", "Laporan per brand"]] },
        {
          title: "Toko",
          links: [admin && ["/pengaturan", "Pengaturan"], admin && sub?.kind !== "free" && ["/langganan", "Langganan"]],
        },
        { links: [[GUIDE_URL, "Panduan"]] },
      ]
    : [];
  const groups: NavGroup[] = raw
    .map((g) => ({
      title: g.title ? t(g.title) : undefined,
      links: g.links.filter((l): l is string[] => !!l).map(([href, label]) => [href, t(label)] as [string, string]),
    }))
    .filter((g) => g.links.length);
  return (
    <>
      {user && (
        <Sidebar
          groups={groups}
          menuLabel={t("Menu")}
          closeLabel={t("Tutup")}
          top={
            <Link href="/" className="flex min-w-0 items-center gap-2">
              <StoreLogo business={user.business} size={32} />
              <span className="truncate text-base font-black tracking-tight">{user.business.name}</span>
            </Link>
          }
          bottom={
            <div className="space-y-2 text-sm">
              <Link href="/akun" className="block truncate rounded-md px-2.5 py-1.5 text-neutral-700 hover:bg-neutral-100">
                <span className="font-medium">{user.name}</span>
                <span className="text-neutral-500"> · {t(ROLES[user.role])}</span>
              </Link>
              <div className="flex items-center justify-between gap-2 px-2.5">
                <form action={logout}>
                  <button className="rounded-md py-1 text-neutral-500 hover:text-neutral-900">{t("Keluar")}</button>
                </form>
                <LangSwitch lang={lang} />
              </div>
            </div>
          }
        />
      )}
      <div className={user ? "lg:pl-64 print:pl-0" : ""}>
      {sub && (sub.kind === "expiring" || sub.kind === "grace") && (
        <div className={`print:hidden border-b px-4 py-2 text-center text-sm ${sub.kind === "grace" ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
          {sub.kind === "grace"
            ? t("Langganan toko habis pada {date}. Toko akan terkunci dalam {n} hari.", { date: fmtDate(sub.until), n: sub.graceLeft })
            : sub.daysLeft === 0
              ? t("Langganan toko habis hari ini.")
              : t("Langganan toko habis dalam {n} hari ({date}).", { n: sub.daysLeft, date: fmtDate(sub.until) })}{" "}
          <Link href="/langganan" className="font-medium underline">
            {t("Cara perpanjang")}
          </Link>
        </div>
      )}
      <main className="mx-auto max-w-6xl px-4 py-6 print:m-0 print:max-w-none print:p-0">{children}</main>
      <footer className="flex items-center justify-center gap-3 py-6 text-center text-xs text-neutral-400 print:hidden">
        {user ? (
          <MgPosLogo size={16} withName className="opacity-60" />
        ) : (
          <Link href="/" className="hover:opacity-100" title={t("Tentang MG-POS")}>
            <MgPosLogo size={16} withName className="opacity-60" />
          </Link>
        )}
        {!user && <LangSwitch lang={lang} />}
      </footer>
      </div>
    </>
  );
}
