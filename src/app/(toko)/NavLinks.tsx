"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export type NavGroup = { title?: string; links: [string, string][] };

/**
 * Menu toko di sidebar kiri, dikelompokkan per kategori.
 * Layar lebar (lg ke atas): sidebar selalu tampil. HP/tablet: tombol ☰ di bar atas membuka laci (drawer) dari kiri.
 * `top` = logo + nama toko, `bottom` = akun, keluar, dan pilihan bahasa.
 */
export default function Sidebar({
  groups,
  top,
  bottom,
  menuLabel,
  closeLabel,
}: {
  groups: NavGroup[];
  top: React.ReactNode;
  bottom: React.ReactNode;
  menuLabel: string;
  closeLabel: string;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  // Tutup laci setelah pindah halaman.
  useEffect(() => setOpen(false), [path]);

  // Tutup dengan Esc, dan jangan gulirkan halaman di belakang laci.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Link aktif = link dengan awalan alamat terpanjang yang cocok, supaya /laporan/brand
  // menandai "Laporan per brand", bukan "Laporan penjualan".
  const hrefs = groups.flatMap((g) => g.links.map(([h]) => h)).filter((h) => !h.endsWith(".pdf"));
  const activeHref = hrefs
    .filter((h) => (h === "/" ? path === "/" : path === h || path.startsWith(h + "/")))
    .sort((a, b) => b.length - a.length)[0];

  const nav = (
    <nav className="flex-1 overflow-y-auto px-3 py-3 text-sm">
      {groups.map((g, i) => (
        <div key={i} className={i ? "mt-4" : ""}>
          {g.title && <div className="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">{g.title}</div>}
          <ul className="space-y-0.5">
            {g.links.map(([href, label]) => (
              <li key={href}>
                {href.endsWith(".pdf") ? (
                  // File (mis. panduan PDF): buka di tab baru, bukan navigasi halaman.
                  <a href={href} target="_blank" rel="noopener" className="block rounded-md px-2.5 py-1.5 text-neutral-700 hover:bg-neutral-100">
                    {label} ↗
                  </a>
                ) : (
                  <Link
                    href={href}
                    aria-current={href === activeHref ? "page" : undefined}
                    className={`block rounded-md px-2.5 py-1.5 ${
                      href === activeHref ? "bg-neutral-900 font-medium text-white" : "text-neutral-700 hover:bg-neutral-100"
                    }`}
                  >
                    {label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* Bar atas khusus HP/tablet */}
      <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-neutral-200 bg-white/95 px-3 py-2 backdrop-blur lg:hidden print:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={menuLabel}
          aria-expanded={open}
          aria-controls="toko-sidebar"
          className="rounded-md p-2 text-neutral-700 hover:bg-neutral-100"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M3 5h14M3 10h14M3 15h14" />
          </svg>
        </button>
        <div className="min-w-0 flex-1">{top}</div>
      </div>

      {/* Latar gelap di belakang laci */}
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden print:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <aside
        id="toko-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-200 print:hidden lg:translate-x-0 ${
          open ? "translate-x-0 shadow-xl" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2 border-b border-neutral-200 px-4 py-3">
          <div className="min-w-0 flex-1">{top}</div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={closeLabel}
            className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        </div>
        {nav}
        <div className="border-t border-neutral-200 px-3 py-3">{bottom}</div>
      </aside>
    </>
  );
}
