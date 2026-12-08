import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/blog";
import { HOME_PATH, SITE_URL } from "@/lib/site";

// mgpos.id/sitemap.xml: hanya halaman publik (halaman depan ID/EN, blog, panduan PDF).
export default function sitemap(): MetadataRoute.Sitemap {
  const home = { languages: { "id-ID": SITE_URL + HOME_PATH.id, en: SITE_URL + HOME_PATH.en } };
  const latest = POSTS.reduce((d, p) => (p.updated > d ? p.updated : d), "2026-12-08");
  return [
    { url: SITE_URL + HOME_PATH.id, lastModified: latest, changeFrequency: "weekly", priority: 1, alternates: home },
    { url: SITE_URL + HOME_PATH.en, lastModified: latest, changeFrequency: "weekly", priority: 0.8, alternates: home },
    { url: `${SITE_URL}/blog`, lastModified: latest, changeFrequency: "weekly", priority: 0.7 },
    ...POSTS.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updated, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${SITE_URL}/panduan/panduan-mg-pos.pdf`, changeFrequency: "monthly", priority: 0.4 },
  ];
}
