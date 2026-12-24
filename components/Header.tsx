"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import type { getDictionary, Lang } from "@/lib/i18n";
import { pageHref, pages } from "@/lib/pages";

type Texts = Pick<ReturnType<typeof getDictionary>, "nav" | "ui" | "site">;

export function Header({ lang, texts }: { lang: Lang; texts: Texts }) {
  const { nav, ui, site } = texts;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Aynı sayfanın diğer dildeki adresi: /tr/iletisim/ <-> /en/iletisim/
  const otherLang: Lang = lang === "tr" ? "en" : "tr";
  const otherHref = pathname.replace(`/${lang}`, `/${otherLang}`);

  // Mobil menü açıkken Esc menüyü kapatır ve odağı düğmeye geri verir
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-secondary bg-bg">
      <div className="container-site flex h-18 items-center justify-between">
        <Link href={pageHref(lang, "home")} className="flex min-h-11 items-center">
          <Logo name={site.name} />
        </Link>

        <button
          ref={menuButton}
          type="button"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? ui.closeMenu : ui.openMenu}
          onClick={() => setOpen(!open)}
          className="-mr-2.5 flex size-11 items-center justify-center rounded-button md:hidden"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <nav
          id="main-nav"
          aria-label={ui.mainNav}
          className={`${open ? "block" : "hidden"} absolute inset-x-0 top-full border-b border-secondary bg-bg px-5 pb-6 md:static md:block md:border-0 md:p-0`}
        >
          <ul className="flex flex-col md:flex-row md:items-center md:gap-7">
            {pages.map(({ key }) => {
              const href = pageHref(lang, key);
              const active = pathname === href;
              return (
                <li key={key}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-12 items-center border-b-2 text-lg transition-colors hover:text-primary md:text-base ${
                      active ? "border-primary font-semibold text-primary" : "border-transparent"
                    }`}
                  >
                    {nav[key]}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href={otherHref}
                hrefLang={otherLang}
                lang={otherLang}
                aria-label={ui.otherLangLabel}
                className="mt-3 inline-flex min-h-11 items-center rounded-button border border-secondary px-4 font-semibold transition-colors hover:bg-secondary md:mt-0"
              >
                {ui.otherLang}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
