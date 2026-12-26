"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId } from "react";

const air = "M0 0q-7 -16 0 -32t0 -32t0 -32"; // yukarı doğru hafif kıvrılan hava
// Sıcak hava rengi: ambere biraz kırmızı katılır, yoksa karanlıkta yeşile çalar
const warm = "color-mix(in srgb, var(--accent) 72%, var(--error))";
const lines = [0.24, 0.52, 0.78]; // çizgilerin yeri: genişliğin oranı

type Props = {
  x: number;
  y: number;
  width: number;
  height: number;
  flat?: boolean; // yerdeki ızgara: hava üstünden değil, içinden çıkar
  on?: boolean;
  level?: number; // 0 ılık, 1 en sıcak
};

// Çalışan petek: çevresinde yumuşak amber ışıma, üstünde süzülen sıcak hava.
// Eğik duran petekte dışına <g transform="matrix(...)"> konur.
export function Heat({ x, y, width, height, flat = false, on = true, level = 0.5 }: Props) {
  const id = useId();
  const still = useReducedMotion();
  const strength = 0.45 + 0.55 * Math.min(1, Math.max(0, level));
  const spread = flat ? 14 : 34; // ışımanın petekten taştığı pay

  return (
    <AnimatePresence>
      {on && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: strength }}
          exit={{ opacity: 0 }}
          transition={{ duration: still ? 0 : 1.2 }}
        >
          <defs>
            <radialGradient id={`${id}glow`}>
              {/* Orta ile kenar aynı güçte: petek lamba gibi değil, ılık bir yüzey gibi durur */}
              <stop offset="0" stopColor={warm} stopOpacity="0.17" />
              <stop offset="0.6" stopColor={warm} stopOpacity="0.15" />
              <stop offset="1" stopColor={warm} stopOpacity="0" />
            </radialGradient>
            {/* Hava çizgisinin iki ucu silinir */}
            <linearGradient id={`${id}air`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-96">
              <stop offset="0" stopColor={warm} stopOpacity="0" />
              <stop offset="0.35" stopColor="color-mix(in srgb, var(--accent) 45%, var(--on-dark))" />
              <stop offset="1" stopColor="var(--on-dark)" stopOpacity="0" />
            </linearGradient>
          </defs>

          <ellipse
            cx={x + width / 2}
            cy={y + height / 2}
            rx={width / 2 + spread}
            ry={height / 2 + spread}
            fill={`url(#${id}glow)`}
          />

          {lines.map((part, index) => (
            <g key={part} transform={`translate(${x + width * part} ${flat ? y + height / 2 : y + 4})`}>
              <motion.g
                className="fill-none"
                stroke={`url(#${id}air)`}
                strokeLinecap="round"
                initial={{ opacity: 0 }}
                animate={still ? { opacity: 0.7 } : { opacity: [0, 1, 0], y: [10, -26] }}
                transition={still ? { duration: 0 } : { duration: 4.5, delay: index * 1.5, repeat: Infinity, ease: "linear" }}
              >
                {/* Geniş ve soluk çizginin içinde ince bir çizgi: kenarı yumuşak görünür */}
                <path d={air} strokeWidth="11" opacity="0.09" />
                <path d={air} strokeWidth="6" opacity="0.11" />
                <path d={air} strokeWidth="2" opacity="0.1" />
              </motion.g>
            </g>
          ))}
        </motion.g>
      )}
    </AnimatePresence>
  );
}
