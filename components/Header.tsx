"use client";

import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Logo } from "@/components/Logo";
import { MenuButton } from "@/components/MenuButton";
import { MobileMenu } from "@/components/MobileMenu";
import type { getDictionary, Lang } from "@/lib/i18n";
import { pageHref, pages } from "@/lib/pages";

type Texts = Pick<ReturnType<typeof getDictionary>, "nav" | "navHint" | "ui" | "site">;

export function Header({ lang, texts }: { lang: Lang; texts: Texts }) {
  const { nav, ui, site } = texts;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Menüyü kapatır, klavye odağını düğmeye geri verir
  function closeAndFocus() {
    setOpen(false);
    menuButton.current?.focus();
  }

  // Menü açıkken arkadaki sayfa kaymaz ve klavyeyle gezilmez; Esc menüyü kapatır
  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll<HTMLElement>("main, footer, .skip-link");
    behind.forEach((element) => (element.inert = true));
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      closeAndFocus();
    }
    // Ekran büyürse (telefon yan çevrilince) tam ekran menü kapanır
    const wide = window.matchMedia("(width >= 64rem)");
    const onWide = () => setOpen(false);

    document.addEventListener("keydown", onKeyDown);
    wide.addEventListener("change", onWide);
    return () => {
      behind.forEach((element) => (element.inert = false));
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 ${open ? "" : "bg-bg"}`}
    >
      <div className="relative z-10 mx-auto flex h-18 max-w-[100rem] items-center justify-between gap-4 px-5 lg:px-6">
        <Link
          href={pageHref(lang, "home")}
          onClick={() => setOpen(false)}
          className="flex min-h-11 items-center"
        >
          <Logo name={site.name} />
        </Link>

        {/* Geniş ekran menüsü */}
        <nav aria-label={ui.mainNav} className="hidden lg:block">
          <ul className="flex rounded-button bg-surface p-1 shadow-card">
            {pages.map(({ key }) => {
              const active = pathname === pageHref(lang, key);
              return (
                <li key={key}>
                  <Link
                    href={pageHref(lang, key)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center rounded-small px-4 font-semibold ${
                      active ? "bg-primary text-on-primary" : "hover:bg-secondary"
                    }`}
                  >
                    {nav[key]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Dil ve menü aynı beyaz çubukta durur; geniş ekranda yalnız dil kalır */}
        <div className={`flex items-center rounded-button bg-surface p-1 ${open ? "" : "shadow-card"}`}>
          <LanguageSwitch lang={lang} label={ui.language} />
          <div className="ml-1 border-l border-secondary pl-1 lg:hidden">
            <MenuButton
              ref={menuButton}
              open={open}
              label={open ? ui.closeMenu : ui.openMenu}
              onClick={() => setOpen(!open)}
            />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <MobileMenu
            lang={lang}
            texts={texts}
            pathname={pathname}
            onClose={() => setOpen(false)}
            onDismiss={closeAndFocus}
          />
        )}
      </AnimatePresence>
    </header>
  );
}
