"use client";

import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import type { getDictionary, Lang } from "@/lib/i18n";
import { pageHref, pages } from "@/lib/pages";

type Texts = Pick<ReturnType<typeof getDictionary>, "nav" | "navHint" | "ui">;
type Props = { lang: Lang; texts: Texts; pathname: string; onClose: () => void; onDismiss: () => void };

// Kartın kapalı hâli sağ üstteki beyaz çubuk kadardır, açılınca sola ve aşağı büyür
const small = "inset(0% 2% 87% 57% round 12px)";
const full = "inset(0% 0% 0% 0% round 20px)";

// Açılan menü: sayfa hafif kararır, çubuk beyaz bir karta dönüşür
export function MobileMenu({ lang, texts, pathname, onClose, onDismiss }: Props) {
  const { nav, navHint, ui } = texts;
  const calm = useReducedMotion(); // Hareket azaltma açıksa yalnız solarak gelir

  return (
    <div className="lg:hidden">
      <motion.div
        aria-hidden="true"
        onClick={onDismiss}
        className="fixed inset-0 bg-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <div className="absolute right-3 top-2.5 w-[calc(100%-1.5rem)] max-w-96 drop-shadow-xl">
        <motion.nav
          id="mobile-nav"
          aria-label={ui.mainNav}
          className="max-h-[calc(100dvh-1.25rem)] overflow-y-auto bg-surface px-2 pb-2 pt-17 text-text"
          initial={calm ? { opacity: 0, clipPath: full } : { opacity: 1, clipPath: small }}
          animate={{ opacity: 1, clipPath: full }}
          exit={calm ? { opacity: 0 } : { clipPath: small, opacity: 0, transition: { duration: 0.18 } }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <ul className="grid gap-1">
            {pages.map(({ key }, index) => {
              const active = pathname === pageHref(lang, key);
              return (
                <motion.li
                  key={key}
                  initial={calm ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.08 + index * 0.03 }}
                >
                  <Link
                    href={pageHref(lang, key)}
                    aria-current={active ? "page" : undefined}
                    onClick={onClose}
                    className={`group flex min-h-16 items-center justify-between rounded-button px-3.5 py-2 -outline-offset-3 ${
                      active ? "bg-secondary" : "hover:bg-bg"
                    }`}
                  >
                    <span>
                      <span className="block font-heading text-[1.3rem] font-semibold leading-tight">{nav[key]}</span>
                      <span className={`block text-sm ${active ? "" : "text-muted"}`}>{navHint[key]}</span>
                    </span>
                    {/* Bulunulan sayfada ok yerine ışığı yanan pencere */}
                    {active ? (
                      <span aria-hidden="true" className="mr-1 h-3.5 w-2.5 rounded-window bg-accent" />
                    ) : (
                      <ArrowRight
                        aria-hidden="true"
                        className="size-[1.1rem] text-muted transition-transform group-hover:translate-x-1"
                      />
                    )}
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        </motion.nav>
      </div>
    </div>
  );
}
