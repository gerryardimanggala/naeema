import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getLang, getT } from "@/lib/i18n";
import { I18nProvider } from "@/components/I18nProvider";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: "MG-POS", template: "%s · MG-POS" },
    description: t("MG-POS: kasir, stok, dan kas untuk toko"),
    manifest: "/manifest.webmanifest",
    applicationName: "MG-POS",
    metadataBase: new URL(SITE_URL),
    openGraph: { siteName: SITE_NAME, type: "website", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
    // Kode verifikasi Google Search Console (opsional, kalau tidak verifikasi lewat DNS).
    verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#111111" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body className="min-h-screen antialiased">
        <I18nProvider lang={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
