"use client";

import { useRouter } from "next/navigation";
import { LANG_COOKIE, type Lang } from "@/lib/i18n-core";

/**
 * Tombol ID | EN. Pilihan disimpan di perangkat ini selama setahun.
 * Dengan `links` (halaman depan: "/" dan "/en"), tombolnya berupa link ke alamat bahasa masing-masing,
 * supaya Google juga menemukan versi Inggris.
 */
export default function LangSwitch({ lang, className = "", links }: { lang: Lang; className?: string; links?: Record<Lang, string> }) {
  const router = useRouter();
  function remember(l: Lang) {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  }
  const cls = (l: Lang) => `px-2 py-1 font-semibold ${lang === l ? "bg-neutral-900 text-white" : "bg-white text-neutral-600 hover:bg-neutral-100"}`;
  return (
    <span className={`inline-flex overflow-hidden rounded-md border border-neutral-300 text-xs ${className}`} role="group" aria-label="Language">
      {(["id", "en"] as Lang[]).map((l) =>
        links ? (
          <a key={l} href={links[l]} hrefLang={l} onClick={() => remember(l)} aria-current={lang === l ? "page" : undefined} className={cls(l)}>
            {l.toUpperCase()}
          </a>
        ) : (
          <button
            key={l}
            type="button"
            onClick={() => {
              remember(l);
              router.refresh();
            }}
            aria-pressed={lang === l}
            className={cls(l)}
          >
            {l.toUpperCase()}
          </button>
        ),
      )}
    </span>
  );
}
