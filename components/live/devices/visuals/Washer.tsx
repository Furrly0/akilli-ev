"use client";

import { animate, motion, motionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useId, useState } from "react";
import { useHouse } from "../../HouseProvider";

// Yıkamanın ilerlemesi (0-1). Tek yerde durur: makine çizimi ilerletir, tabletteki halka okur.
// Böylece tabletteki ayar kapalıyken de yıkama sürer. 1 olunca çamaşır hazırdır.
export const washProgress = motionValue(0);
const washSeconds = 30;

// Yıkamanın üç bölümü ve başladıkları yer: yıkama, durulama, sıkma
export const rinseStart = 0.6;
export const spinStart = 0.85;

// Camın içindeki çamaşırlar (cam: merkezi 0,0 olan 10 birimlik daire)
const clothes = [
  { d: "M-9 2 Q-9 -7 -2 -8 Q4 -6 1 0 Q-3 6 -9 2Z", color: "fill-secondary/90" },
  { d: "M-2 -8 Q7 -9 9 -1 Q7 4 2 2 Q-3 -3 -2 -8Z", color: "fill-accent/65" },
  { d: "M-2 0 Q5 -1 8 4 Q4 10 -2 9 Q-5 4 -2 0Z", color: "fill-on-dark/85" },
  { d: "M-9 3 Q-3 0 0 5 Q-2 10 -6 8Z", color: "fill-muted" },
];

export function Washer({ daylight }: { daylight: number }) {
  const { house, change } = useHouse();
  const reducedMotion = useReducedMotion();
  const id = useId();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!house.washer) {
      if (washProgress.get() < 1) washProgress.set(0); // yarıda durduruldu
      return;
    }
    washProgress.set(0);
    const wash = animate(washProgress, 1, { duration: washSeconds, ease: "linear" });
    return () => wash.stop();
  }, [house.washer]);

  // Sayfadan çıkınca eski yıkama unutulur
  useEffect(() => () => washProgress.set(0), []);

  useMotionValueEvent(washProgress, "change", (value) => {
    setDone(value === 1);
    if (value === 1) change({ washer: false });
  });

  // Tambur ilerlemeyle döner: yıkarken ağır, durularken ters yöne, sıkarken hızlı
  const turn = useTransform(washProgress, [0, rinseStart, spinStart, 1], [0, 2160, 1440, 3600]);
  // Su dolar, sıkmadan önce boşalır (küçük sayı: su yüksek)
  const water = useTransform(washProgress, [0, 0.06, spinStart - 0.05, spinStart], [11, 2, 2, 11]);

  // Akşam mutfak karanlıksa camın içi de loş görünür
  const light = Math.max(daylight, house.lamps.kitchen / 100);

  return (
    <g>
      <g className="transition-opacity duration-500" style={{ opacity: house.washer ? 1 : 0 }}>
        <g transform="translate(862.3 463.3) rotate(6) scale(1.05 0.94)">
          <clipPath id={`${id}-glass`}>
            <circle r="10" />
          </clipPath>
          {/* Tamburun derinliği: ortası açık, kenarı karanlık */}
          <radialGradient id={`${id}-depth`}>
            <stop offset="0.45" stopColor="var(--dark)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--dark)" stopOpacity="0.9" />
          </radialGradient>
          <g clipPath={`url(#${id}-glass)`}>
            <motion.g style={{ rotate: reducedMotion ? 0 : turn }}>
              <circle r="10" className="fill-dark" />
              {clothes.map(({ d, color }) => (
                <path key={d} d={d} className={`${color} stroke-dark/40`} strokeWidth="0.5" />
              ))}
              {/* Kumaş kıvrımları */}
              <path d="M-6 -4 Q-4 -3 -4 0 M4 -6 Q3 -3 5 -1 M1 3 Q3 4 3 7 M-5 5 Q-3 4 -2 7" className="fill-none stroke-dark/35" strokeWidth="0.5" />
            </motion.g>
            <motion.g style={{ y: reducedMotion && house.washer ? 2 : water }}>
              <path d="M-11 0 Q-5.5 -1.2 0 0 T11 0 V20 H-11Z" className="fill-primary/30" />
              <path d="M-11 0 Q-5.5 -1.2 0 0 T11 0" className="fill-none stroke-on-dark/80" strokeWidth="0.5" />
            </motion.g>
            <circle r="10" className="fill-dark" opacity={0.45 * (1 - light)} />
            <circle r="10" fill={`url(#${id}-depth)`} />
            {/* Cam yansıması: yerinden oynamaz */}
            <path d="M-7 -3 A7.6 7.6 0 0 1 -1 -7.5" className="fill-none stroke-on-dark/60" strokeWidth="1" strokeLinecap="round" />
          </g>
        </g>
        {/* Durum ışığı ve makinenin küçük ekranındaki ilerleme */}
        <circle cx="863" cy="445.5" r="2" className="fill-accent/30" />
        <circle cx="863" cy="445.5" r="0.9" className="fill-accent" />
        <motion.path d="M871.5 446 L878.5 446.6" className="stroke-accent" strokeWidth="0.8" style={{ pathLength: washProgress }} />
      </g>

      {/* Çamaşır hazır işareti */}
      <g transform="translate(876 436)" className="transition-opacity duration-300" style={{ opacity: done ? 1 : 0 }}>
        <circle r="4.8" className="fill-surface" />
        <path d="M-2.1 0.2 L-0.6 1.7 L2.2 -1.4" className="fill-none stroke-primary" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
}
