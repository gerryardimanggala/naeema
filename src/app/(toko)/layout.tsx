import Link from "next/link";
import { getCurrentUser, isAdmin } from "@/lib/session";
import { logout } from "./actions";
import { MgPosLogo, StoreLogo } from "@/components/brand";
import { ROLES } from "@/lib/constants";
import NavLinks from "./NavLinks";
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
  const links = locked
    ? [["/langganan", t("Langganan")]]
    : user
    ? [
        ["/", "Ringkasan"],
        ["/kasir", "Kasir"],
        ["/penjualan", "Penjualan"],
        ["/kas", "Kas"],
        ["/pengeluaran", "Pengeluaran"],
        ["/stok", "Stok"],
        ["/event", "Event|menu"],
        ...(isAdmin(user)
          ? [
              ["/produk", "Produk|menu"],
              ["/laporan", "Laporan"],
              ["/pengaturan", "Pengaturan"],
              ...(sub?.kind === "free" ? [] : [["/langganan", "Langganan"]]),
            ]
          : []),
        [GUIDE_URL, "Panduan"],
      ].map(([href, label]) => [href, t(label)])
    : [];
  return (
    <>
      {user && (
        <header className="print:hidden z-10 sm:sticky sm:top-0 border-b border-neutral-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-2">
            <Link href="/" className="flex min-w-0 flex-1 items-center gap-2">
              <StoreLogo business={user.business} size={32} />
              <span className="truncate text-lg font-black tracking-tight">{user.business.name}</span>
            </Link>
            <form action={logout} className="flex shrink-0 items-center gap-1 text-xs text-neutral-500">
              <Link href="/akun" className="max-w-[8rem] truncate rounded-md px-2 py-1 hover:bg-neutral-100">
                {user.name}
                <span className="hidden sm:inline"> · {t(ROLES[user.role])}</span>
              </Link>
              <button className="rounded-md px-2 py-1 hover:bg-neutral-100">{t("Keluar")}</button>
            </form>
            <LangSwitch lang={lang} className="shrink-0" />
          </div>
          <div className="mx-auto max-w-6xl px-3 pb-2 pt-1.5">
            <NavLinks links={links as [string, string][]} />
          </div>
        </header>
      )}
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
    </>
  );
}
