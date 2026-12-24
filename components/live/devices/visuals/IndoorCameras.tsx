"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useHouse } from "../../HouseProvider";

// Fotoğraftaki iki kamera: merceğin yeri (x, y), ölçüsü ve eğimi; floor: zeminde gördüğü alan
const cameras = [
  { id: "living", lamp: "living", x: 470.4, y: 376.1, rx: 2.5, ry: 2.5, turn: 0, floor: { x: 440, y: 490, rx: 86, ry: 27 } },
  { id: "entry", lamp: "kitchen", x: 695.8, y: 395.5, rx: 2.5, ry: 3.5, turn: 25, floor: { x: 718, y: 546, rx: 70, ry: 21 } },
] as const;

// Kapak kameranın gövdesiyle aynı renkte: kırık beyaz
const lid = "color-mix(in srgb, color-mix(in srgb, var(--surface) 60%, var(--accent)) 70%, var(--dark))";

export function IndoorCameras({ daylight }: { daylight: number }) {
  const { house } = useHouse();
  const reducedMotion = useReducedMotion();

  return cameras.map(({ id, lamp, x, y, rx, ry, turn, floor }) => {
    const light = Math.max(daylight, house.lamps[lamp] / 100);
    const lens = { cx: x, cy: y, rx, ry, transform: `rotate(${turn} ${x} ${y})` };
    const left = floor.x - floor.rx;
    const right = floor.x + floor.rx;

    return (
      <g key={id}>
        <defs>
          {/* Koni merceğin yanında belirgin, zemine indikçe silik */}
          <linearGradient id={`view-${id}`} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={floor.x} y2={floor.y + floor.ry}>
            <stop offset="0" stopColor="var(--surface)" stopOpacity="0.26" />
            <stop offset="0.5" stopColor="var(--surface)" stopOpacity="0.1" />
            <stop offset="1" stopColor="var(--surface)" stopOpacity="0.05" />
          </linearGradient>
          <clipPath id={`lens-${id}`}>
            <ellipse {...lens} />
          </clipPath>
        </defs>

        <AnimatePresence>
          {house.lens && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
              {/* Görüş alanı: yavaşça belirginleşip hafifler */}
              <motion.g
                animate={reducedMotion ? { opacity: 1 } : { opacity: [1, 0.6, 1] }}
                transition={{ duration: 5, repeat: reducedMotion ? 0 : Infinity, ease: "easeInOut" }}
              >
                <path
                  d={`M${x} ${y} L${left} ${floor.y} A${floor.rx} ${floor.ry} 0 0 0 ${right} ${floor.y} Z`}
                  fill={`url(#view-${id})`}
                />
                <ellipse
                  cx={floor.x}
                  cy={floor.y}
                  rx={floor.rx}
                  ry={floor.ry}
                  className="fill-surface/7 stroke-surface/15"
                  strokeWidth="0.6"
                />
              </motion.g>
              {/* Durum ışığı: merceğin hemen altında */}
              <circle cx={x} cy={y + ry + 1.1} r="2.2" className="fill-accent/30" />
              <circle cx={x} cy={y + ry + 1.1} r="0.7" className="fill-accent" />
            </motion.g>
          )}
        </AnimatePresence>

        {/* Kapak: açılınca yukarı kayar, mercek ortaya çıkar. Oda karanlıksa kapak da kararır. */}
        <g clipPath={`url(#lens-${id})`}>
          <g className="transition-transform duration-500 ease-out" style={{ transform: `translateY(${house.lens ? -9 : 0}px)` }}>
            <rect x={x - 5} y={y - 5} width="10" height="10" fill={lid} />
            <rect
              x={x - 5}
              y={y - 5}
              width="10"
              height="10"
              className="fill-dark transition-opacity duration-300"
              opacity={(1 - light) * 0.85}
            />
          </g>
        </g>
        {/* Kapağın çevresindeki ince yuva */}
        <ellipse {...lens} className="fill-none stroke-dark/50" strokeWidth="0.4" />
      </g>
    );
  });
}
