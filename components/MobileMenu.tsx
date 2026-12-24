"use client";

import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { SitePlan } from "@/components/SitePlan";
import type { getDictionary, Lang } from "@/lib/i18n";
import { pageHref, pages } from "@/lib/pages";

type Texts = Pick<ReturnType<typeof getDictionary>, "nav" | "navHint" | "ui">;
type Props = { lang: Lang; texts: Texts; pathname: string; onClose: () => void };

// Tam ekran menü: büyük sayfa adları sırayla belirir, arkada Hanea Evleri'nin planı durur
export function MobileMenu({ lang, texts, pathname, onClose }: Props) {
  const { nav, navHint, ui } = texts;

  return (
    <MotionConfig reducedMotion="user">
      <nav
        id="mobile-nav"
        aria-label={ui.mainNav}
        className="fixed inset-x-0 bottom-0 top-18 overflow-y-auto bg-primary text-on-primary lg:hidden"
      >
        <SitePlan className="pointer-events-none fixed -right-72 bottom-0 w-184 text-secondary opacity-25" />
        <ul className="relative px-5 pb-10 pt-4 md:px-10">
          {pages.map(({ key }, index) => {
            const active = pathname === pageHref(lang, key);
            return (
              <motion.li
                key={key}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.05, ease: "easeOut" }}
              >
                <Link
                  href={pageHref(lang, key)}
                  aria-current={active ? "page" : undefined}
                  onClick={onClose}
                  className="group flex items-center gap-4 py-3"
                >
                  {/* Bulunulan sayfa: solunda amber pencere yanar */}
                  <span
                    aria-hidden="true"
                    className={`h-12 w-2 shrink-0 rounded-full ${active ? "bg-accent" : "bg-primary-hover"}`}
                  />
                  <span>
                    <span className="block font-heading text-4xl font-semibold leading-tight tracking-tight group-hover:underline md:text-6xl">
                      {nav[key]}
                    </span>
                    <span className="mt-0.5 block">{navHint[key]}</span>
                  </span>
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </nav>
    </MotionConfig>
  );
}
