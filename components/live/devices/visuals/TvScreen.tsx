"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { House } from "../../state";
import { DoorScene } from "./DoorScene";
import { FilmScene } from "./FilmScene";
import { GameScene } from "./GameScene";
import { useScreenClock } from "./screenClock";

type Props = {
  tv: House["tv"];
  bell: boolean;
  doorText?: string; // evdeki küçük ekranda okunmaz, yalnız tablette yazılır
  className?: string;
};

// Televizyonun ekranı (160x90). Evdeki televizyon da tabletteki önizleme de bunu kullanır.
export function TvScreen({ tv, bell, doorText, className }: Props) {
  const still = useReducedMotion();
  useScreenClock(tv !== "off" && !bell && !still);

  const delay = tv === "game" ? 0.8 : 0.1; // oyunda önce konsol uyanır
  const line = still ? { duration: 0 } : { duration: 0.25, delay };
  const open = still ? { duration: 0 } : { duration: 0.45, delay: delay + 0.25, ease: "easeOut" as const };

  return (
    <svg aria-hidden="true" viewBox="0 0 160 90" width="160" height="90" className={className}>
      <AnimatePresence initial={false}>
        {tv !== "off" && (
          // Ekran ortadaki ince çizgiden açılır, kapanırken yine çizgiye iner
          <motion.g
            key="screen"
            style={{ transformBox: "view-box", transformOrigin: "80px 45px" }}
            initial={{ scaleX: 0, scaleY: 0.02 }}
            animate={{ scaleX: 1, scaleY: 1, transition: { scaleX: line, scaleY: open } }}
            exit={{
              scaleX: 0,
              scaleY: 0.02,
              transition: { scaleY: { duration: still ? 0 : 0.25 }, scaleX: { duration: still ? 0 : 0.2, delay: still ? 0 : 0.25 } },
            }}
          >
            <rect width="160" height="90" fill="var(--dark)" />
            <motion.g animate={{ opacity: bell ? 0.35 : 1 }}>
              <motion.g key={tv} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                {tv === "film" ? <FilmScene /> : <GameScene />}
              </motion.g>
            </motion.g>
            <AnimatePresence>
              {bell && (
                <motion.g key="door" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }}>
                  {/* Duraklat işareti: film ya da oyun kaldığı yerde bekliyor */}
                  <path d="M12 38h5v14h-5zM21 38h5v14h-5z" fill="var(--on-dark)" />
                  <rect x="37" y="7" width="116" height="65.5" fill="var(--on-dark)" />
                  <DoorScene x={38} y={8} width={114} height={63.5} />
                  {doorText && (
                    <text x="95" y="83.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--on-dark)">
                      {doorText}
                    </text>
                  )}
                </motion.g>
              )}
            </AnimatePresence>
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}
