// Tampilan halaman blog publik (mgpos.id/blog). Artikel dalam bahasa Indonesia.
import Link from "next/link";
import { MgPosLogo } from "@/components/brand";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="id" className="min-h-screen bg-[#f6f5f3]">
      <header className="border-b border-neutral-200/70 bg-[#f6f5f3]/90">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Link href="/" aria-label="MG-POS" className="mr-auto">
            <MgPosLogo size={28} withName />
          </Link>
          <Link href="/blog" className="text-sm text-neutral-600 hover:text-neutral-900">Blog</Link>
          <Link href="/daftar" className="btn shrink-0">Coba gratis</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">{children}</main>
      <footer className="border-t border-neutral-200 py-8 text-sm text-neutral-500">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-4 px-4">
          <span className="mr-auto">© {new Date().getFullYear()} MG-POS · Aplikasi kasir online</span>
          <Link href="/" className="hover:text-neutral-900">Beranda</Link>
          <Link href="/#harga" className="hover:text-neutral-900">Harga</Link>
          <Link href="/login" className="hover:text-neutral-900">Masuk toko</Link>
        </div>
      </footer>
    </div>
  );
}
