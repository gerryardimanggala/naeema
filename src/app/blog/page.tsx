import type { Metadata } from "next";
import Link from "next/link";
import { fmtPostDate, POSTS } from "@/lib/blog";
import { OG_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Blog MG-POS: Tips Kasir, Stok, dan Jualan di Pameran" },
  description: "Tips mencatat penjualan, stok, dan uang tunai untuk toko yang berjualan di toko offline, marketplace, bazar, dan pameran.",
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", url: "/blog", title: "Blog MG-POS", locale: "id_ID", images: [OG_IMAGE] },
};

export default function BlogIndex() {
  const posts = [...POSTS].sort((a, b) => b.published.localeCompare(a.published));
  return (
    <>
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Blog MG-POS</h1>
      <p className="mt-2 text-neutral-600">Tips mencatat penjualan, stok, dan kas untuk toko yang berjualan di banyak tempat.</p>
      <ul className="mt-8 space-y-4">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="block rounded-xl border border-neutral-200 bg-white p-5 hover:border-neutral-400">
              <h2 className="text-lg font-semibold">{p.title}</h2>
              <p className="mt-1 text-sm text-neutral-600">{p.description}</p>
              <p className="mt-2 text-xs text-neutral-500">{fmtPostDate(p.published)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
