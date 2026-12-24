"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { languages, type Lang } from "@/lib/languages";

// Aynı sayfanın diğer dildeki hâline götürür: /tr/iletisim/ <-> /en/iletisim/
export function LanguageSwitch({ lang, label }: { lang: Lang; label: string }) {
  const pathname = usePathname();

  return (
    <div role="group" aria-label={label} className="flex rounded-button border border-current p-0.5">
      {languages.map((code) => (
        <Link
          key={code}
          href={pathname.replace(`/${lang}`, `/${code}`)}
          hrefLang={code}
          aria-label={code === "tr" ? "Türkçe" : "English"}
          aria-current={code === lang ? "true" : undefined}
          className={`flex size-11 items-center justify-center rounded-[0.6rem] text-sm font-semibold uppercase ${
            code === lang ? "bg-secondary text-text" : "hover:underline"
          }`}
        >
          {code}
        </Link>
      ))}
    </div>
  );
}
