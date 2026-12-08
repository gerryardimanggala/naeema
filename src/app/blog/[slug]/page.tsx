import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmtPostDate, getPost, POSTS } from "@/lib/blog";
import { absUrl, jsonLd, OG_IMAGE, SITE_NAME } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: { absolute: `${post.seoTitle} | ${SITE_NAME}` },
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      locale: "id_ID",
      publishedTime: post.published,
      modifiedTime: post.updated,
      images: [OG_IMAGE],
    },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const url = absUrl(`/blog/${post.slug}`);
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      inLanguage: "id-ID",
      datePublished: post.published,
      dateModified: post.updated,
      mainEntityOfPage: url,
      image: absUrl(OG_IMAGE.url),
      keywords: post.keywords.join(", "),
      author: { "@type": "Organization", name: SITE_NAME, url: absUrl("/") },
      publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: absUrl("/brand/mg-pos-512.png") } },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: "Blog", item: absUrl("/blog") },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />
      <nav className="text-sm text-neutral-500">
        <Link href="/" className="hover:text-neutral-900">Beranda</Link> / <Link href="/blog" className="hover:text-neutral-900">Blog</Link>
      </nav>
      <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{post.title}</h1>
      <p className="mt-3 text-sm text-neutral-500">
        Tim MG-POS · <time dateTime={post.published}>{fmtPostDate(post.published)}</time>
      </p>
      <div className="mt-6">{post.body}</div>
      <div className="mt-12 rounded-2xl bg-neutral-900 p-6 text-white">
        <p className="text-lg font-bold">Coba MG-POS gratis</p>
        <p className="mt-1 text-sm text-neutral-300">Kasir, stok per lokasi, dan posisi uang per orang dalam satu aplikasi. Bisa dipakai dalam Rupiah, Ringgit, dan Dolar Singapura.</p>
        <Link href="/daftar" className="mt-4 inline-flex rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-200">Daftarkan toko</Link>
      </div>
    </article>
  );
}
