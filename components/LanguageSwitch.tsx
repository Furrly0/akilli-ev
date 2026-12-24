"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { languages, type Lang } from "@/lib/languages";

// Aynı sayfanın diğer dildeki hâline götürür: /tr/iletisim/ <-> /en/iletisim/
export function LanguageSwitch({ lang, label }: { lang: Lang; label: string }) {
  const pathname = usePathname();

  return (
    <div role="group" aria-label={label} className="flex">
      {languages.map((code) => (
        <Link
          key={code}
          href={pathname.replace(`/${lang}`, `/${code}`)}
          hrefLang={code}
          scroll={false} // dil değişince sayfada aynı yerde kalınır
          aria-label={code === "tr" ? "Türkçe" : "English"}
          aria-current={code === lang ? "true" : undefined}
          className={`flex size-11 items-center justify-center rounded-small text-sm font-semibold uppercase ${
            code === lang ? "bg-secondary" : "hover:underline"
          }`}
        >
          {code}
        </Link>
      ))}
    </div>
  );
}
