"use client";

import { animate, motion, motionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useId } from "react";
import { useHouse } from "../../HouseProvider";

// Fırının o anki ve seçilen sıcaklığı (°C). Tablet de camın rengi de buradan okur.
export const roomTemp = 25;
export const ovenTemp = motionValue(roomTemp);
export const ovenGoal = motionValue(180);

// Fırını seçilen dereceye ısıtır ya da soğutur: gösterimde saniyede 25 derece
export function heatOven(on: boolean, instant: boolean) {
  const goal = on ? ovenGoal.get() : roomTemp;
  const seconds = Math.abs(goal - ovenTemp.get()) / 25;
  animate(ovenTemp, goal, { duration: instant ? 0 : seconds, ease: "linear" });
}

// Köz rengi: amber ile kırmızının karışımı
const ember = "color-mix(in srgb, var(--accent) 60%, var(--error))";

export function OvenGlow({ daylight }: { daylight: number }) {
  const { house } = useHouse();
  const instant = useReducedMotion() ?? false;
  const id = useId();

  useEffect(() => heatOven(house.oven, instant), [house.oven, instant]);

  const glow = useTransform(ovenTemp, [roomTemp, 150, 250], [0, 0.75, 1]);
  const spill = 0.4 - daylight * 0.25; // gündüz fırının ışığı çevrede az seçilir

  return (
    <motion.g style={{ opacity: glow }}>
      <radialGradient id={`${id}-glass`} cy="0.35" r="0.75">
        <stop offset="0" stopColor={ember} stopOpacity="0.85" />
        <stop offset="1" stopColor={ember} stopOpacity="0.15" />
      </radialGradient>
      <radialGradient id={`${id}-spill`}>
        <stop offset="0" stopColor="var(--accent)" />
        <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
      </radialGradient>

      {/* Alttaki çekmeceye ve adanın kenarına düşen ışık */}
      <ellipse cx="823" cy="441" rx="20" ry="9" fill={`url(#${id}-spill)`} opacity={spill} />
      <ellipse cx="824" cy="479" rx="30" ry="5" fill={`url(#${id}-spill)`} opacity={spill * 0.5} />

      {/* Fırın camı: 30x20'lik çizim, fotoğraftaki kapağın eğimine oturur */}
      <g transform="matrix(1.02 0.055 -0.07 0.96 809.2 413.6)">
        <rect x="2" y="1.5" width="26" height="15.5" rx="1" fill={`url(#${id}-glass)`} />
        {/* Tepsi ve içindeki yemek, ışığın önünde koyu durur */}
        <path d="M9 11.5 Q10 8 15 8 T21 11.5Z" className="fill-dark/70" />
        <path d="M3.5 11.8 H26.5" className="stroke-dark/80" strokeWidth="0.7" />
        {/* Üst ve alt rezistans */}
        <g className="fill-none stroke-accent" strokeLinecap="round">
          <path d="M5 3.8 H25" strokeWidth="2.2" opacity="0.3" />
          <path d="M5 3.8 H25" strokeWidth="0.7" />
          <path d="M6 15.2 H24" strokeWidth="0.5" opacity="0.7" />
        </g>
      </g>
    </motion.g>
  );
}
