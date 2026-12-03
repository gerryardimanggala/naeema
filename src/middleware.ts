// 1) Halaman depan: pengunjung yang belum masuk dan membuka "/" melihat halaman tentang MG-POS (/beranda),
//    bukan langsung halaman masuk. Yang sudah masuk tetap ke ringkasan toko.
// 2) Tetapkan bahasa sekali per perangkat: kalau belum ada pilihan, ambil dari bahasa browser lalu simpan di cookie.
//    Dengan begitu semua permintaan berikutnya (termasuk aksi formulir) memakai bahasa yang sama.
import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, langFromAcceptLanguage } from "@/lib/i18n-lang";

// Sama dengan SESSION_COOKIE di lib/session.ts (tidak diimpor karena file itu memakai database).
const SESSION_COOKIE = "naeema_session";

export function middleware(req: NextRequest) {
  const home = req.nextUrl.pathname === "/" && !req.cookies.get(SESSION_COOKIE);
  const hasLang = !!req.cookies.get(LANG_COOKIE);
  if (!home && hasLang) return NextResponse.next();

  const headers = new Headers(req.headers);
  const lang = hasLang ? null : langFromAcceptLanguage(req.headers.get("accept-language"));
  if (lang) headers.set("cookie", [req.headers.get("cookie"), `${LANG_COOKIE}=${lang}`].filter(Boolean).join("; "));
  const res = home
    ? NextResponse.rewrite(new URL("/beranda", req.url), { request: { headers } })
    : NextResponse.next({ request: { headers } });
  if (lang) res.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: 365 * 864e2, sameSite: "lax" });
  return res;
}

export const config = {
  matcher: ["/((?!_next/|api/|brand/|icon|apple-icon|manifest|favicon).*)"],
};
