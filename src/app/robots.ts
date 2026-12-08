import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// mgpos.id/robots.txt. Halaman aplikasi tetap boleh dirayapi supaya Google membaca tag noindex-nya.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
