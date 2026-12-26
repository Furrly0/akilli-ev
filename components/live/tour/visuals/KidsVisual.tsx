"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useHouse } from "../../HouseProvider";
import { Blind } from "./Blind";
import { Heat } from "./Heat";
import { LampGlow } from "./LampGlow";

// Gece lambasının ışığı: komodinin, yastığın ve arkadaki duvarın çevresi
const nightMask = "radial-gradient(ellipse 13% 24% at 38.6% 64%, black 0%, rgb(0 0 0 / 0.6) 35%, transparent 100%)";
const nightTint = "radial-gradient(ellipse 9% 16% at 38.6% 63.5%, color-mix(in srgb, var(--accent) 60%, transparent), transparent)";

const waves = [0, 1, 2];
// Halkalar komodinin üst çizgisinin altına inmez, hoparlörün önünden geçmez
const aroundSpeaker = "M0 0H1344V495H0Z M543 474Q543 470 548 470H560Q565 470 565 474V495H543Z";

// Ninni: hoparlörden duvara yavaşça yayılan yumuşak halkalar
function LullabyWaves() {
  const still = useReducedMotion();
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.6 }}>
      <clipPath id="tour-lullaby">
        <path d={aroundSpeaker} clipRule="evenodd" />
      </clipPath>
      <g clipPath="url(#tour-lullaby)">
        <g transform="translate(554 485)">
          {waves.map((wave) => (
            <motion.g
              key={wave}
              className="fill-none stroke-accent"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={still ? { scale: 0.45 + wave * 0.25, opacity: 0.6 - wave * 0.15 } : { scale: [0.3, 0.5, 1], opacity: [0, 0.8, 0] }}
              transition={still ? { duration: 0 } : { duration: 4.2, times: [0, 0.3, 1], delay: wave * 1.4, repeat: Infinity, ease: "linear" }}
            >
              {/* Geniş soluk halka, ince halkanın kenarını yumuşatır */}
              <circle r="52" strokeWidth="6" opacity="0.18" />
              <circle r="52" strokeWidth="1.6" opacity="0.75" />
            </motion.g>
          ))}
        </g>
      </g>
    </motion.g>
  );
}

export function KidsVisual() {
  const { house } = useHouse();
  const { kids, kidsNight } = house.lamps;

  return (
    <>
      <svg viewBox="0 0 1344 756" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <Blind
          room="kids"
          x={525}
          width={294}
          bottom={225}
          height={280}
          down={200}
          area="M525 146H819V430H525Z"
          closed={house.kidsBlind}
          lamp={kids}
        />
      </svg>
      <LampGlow photo="/gorseller/oda/kids-acik.avif" mask={nightMask} level={kidsNight / 100} tint={nightTint} />
      <svg viewBox="0 0 1344 756" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <Heat x={593} y={452} width={158} height={98} on={house.heat > 17} level={(house.heat - 17) / 9} />
        <AnimatePresence>{house.lullaby && <LullabyWaves />}</AnimatePresence>
      </svg>
    </>
  );
}
