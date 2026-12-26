"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { useHouse } from "../../HouseProvider";
import { Heat } from "./Heat";

// Küçük durum ışığının yeşili: ana rengin parlak tonu
const green = "oklch(from var(--primary) 0.82 0.16 h)";

// Camın arkasındaki koyu mont
const coat = "color-mix(in srgb, var(--dark) 45%, black)";

// Küçük durum ışığı: parlak nokta ve çevresine yayılan ışık
function Led({ x, y, size, color, on }: { x: number; y: number; size: number; color: string; on: boolean }) {
  const id = useId();
  return (
    <g transform={`translate(${x} ${y})`} className="transition-opacity duration-500" style={{ opacity: on ? 1 : 0 }}>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity="0.6" />
        <stop offset="0.3" stopColor={color} stopOpacity="0.2" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
      <circle r={size * 10} fill={`url(#${id})`} />
      <circle r={size} fill={color} />
    </g>
  );
}

// Kapının buzlu camında duran kişi: ne kadar yakınsa o kadar koyu, kenarları hep dağınık
function Visitor() {
  const still = useReducedMotion();
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.8 }}>
      <g clipPath="url(#tour-door-glass)">
        <g filter="url(#tour-frost)">
          {/* Gövde camdan geniştir, solda dar bir gökyüzü kalır */}
          <path d="M502 560C503 480 496 420 501 376Q507 352 521 346Q548 352 556 382V560Z" fill={coat} opacity="0.62" />
          <ellipse cx="520" cy="331" rx="10" ry="15" fill="color-mix(in srgb, var(--error) 30%, var(--on-dark))" opacity="0.55" />
          <path d="M508 327Q508 312 520 312T532 327Z" fill={coat} opacity="0.75" />
        </g>
        {/* Zilin ışığı: kapının dışında, camın sağında */}
        <motion.ellipse
          cx="537"
          cy="418"
          rx="40"
          ry="62"
          fill="url(#tour-bell)"
          initial={{ opacity: 0.6 }}
          animate={still ? {} : { opacity: [0.35, 0.9, 0.35] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </g>
    </motion.g>
  );
}

export function HallVisual() {
  const { house } = useHouse();
  const dim = 1 - house.lamps.hall * 0.006; // oda aydınlıkken küçük ışıklar az seçilir

  return (
    <svg viewBox="0 0 1344 756" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <clipPath id="tour-door-glass"><rect x="493" y="265.5" width="43" height="293.5" /></clipPath>
        <clipPath id="tour-tablet"><rect x="689" y="333" width="53.5" height="35.5" rx="1" /></clipPath>
        <filter id="tour-frost" x="-20%" y="-10%" width="140%" height="120%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
        <radialGradient id="tour-bell">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.6" />
          <stop offset="0.5" stopColor="var(--accent)" stopOpacity="0.16" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tour-screen">
          <stop offset="0" stopColor="var(--secondary)" stopOpacity="0.6" />
          <stop offset="0.5" stopColor="var(--secondary)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--secondary)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <AnimatePresence>{house.bell && <Visitor key="visitor" />}</AnimatePresence>

      {/* Kilit: yeşil kilitli, amber açık */}
      <Led x={625.8} y={395.5} size={1.3} color={green} on={house.locked} />
      <Led x={625.8} y={395.5} size={1.3} color="var(--accent)" on={!house.locked} />

      {/* Duvar tableti: zil çalınca kapıdaki görüntü gelir, duvara hafif ışık düşer */}
      <g className="transition-opacity duration-300" style={{ opacity: house.bell ? 1 : 0 }}>
        <path
          d="M590 260H842V440H590Z M686.5 330V371.5H745.2V330Z"
          fillRule="evenodd"
          fill="url(#tour-screen)"
          opacity={dim}
        />
        <image
          href="/gorseller/kapi-zili.webp"
          x="689"
          y="333"
          width="53.5"
          height="35.5"
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#tour-tablet)"
        />
        {/* Camdaki yansıma fotoğraftakiyle aynı eğimde */}
        <path d="M689 333H719L704 368.5H689Z" className="fill-on-dark/6" />
      </g>

      {/* Kamera: kapağı açıkken gövdesindeki ışık yanar */}
      <Led x={911.5} y={182} size={0.9} color={green} on={house.lens} />

      <Heat x={793} y={247} width={100} height={303} on={house.heat > 17} level={(house.heat - 17) / 9} />
    </svg>
  );
}
