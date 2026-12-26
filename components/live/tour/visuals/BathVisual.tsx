"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useHouse } from "../../HouseProvider";
import { Heat } from "./Heat";

// Duşun içi: camın yeşil kenarı (x 239-244) dışarıda kalır, su ve buhar onun önüne geçmez
const showerArea = "M0 0H239V756H0Z M244 0H272L405 126V642L290 756H244Z";
// Suyun yolu: başlığın altından zemindeki aynı büyüklükte yuvarlağa
const waterArea = "M211 164A41 10 0 0 0 293 164V684A41 10 0 0 1 211 684Z";

// Su çizgileri üç katmandır, her katman ayrı hızda düşer
const gap = 170; // bir katman bu kadar kayınca çizgiler yeniden üst üste gelir
const layers = [
  { fall: 0.3, color: "stroke-on-dark", opacity: 0.34 },
  { fall: 0.36, color: "stroke-on-dark", opacity: 0.24 },
  { fall: 0.42, color: "stroke-dark", opacity: 0.16 },
];
const streams = Array.from({ length: 30 }, (_, index) => ({
  x: 214 + index * 2.6 + (index % 4) * 0.5,
  length: 60 + ((index * 37) % 60),
  start: (index * 67) % gap,
}));

// Damlaların zemine değdiği yerler
const drops = [
  { x: 222, y: 684 }, { x: 262, y: 679 }, { x: 281, y: 687 }, { x: 234, y: 691 },
  { x: 254, y: 693 }, { x: 214, y: 688 }, { x: 271, y: 692 }, { x: 247, y: 682 },
];

function Water() {
  const still = useReducedMotion();
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.4 }}>
      {/* Islanan zemin biraz koyulaşır */}
      <ellipse cx="252" cy="689" rx="88" ry="20" fill="url(#tour-wet)" />
      <g clipPath="url(#tour-water)">
        <rect x="211" y="160" width="82" height="540" className="fill-on-dark/6" />
        {layers.map(({ fall, color, opacity }, layer) => (
          <motion.g
            key={fall}
            className={color}
            strokeWidth="0.8"
            opacity={opacity}
            animate={still ? {} : { y: [0, gap] }}
            transition={{ duration: fall, repeat: Infinity, ease: "linear" }}
          >
            {streams
              .filter((_, index) => index % layers.length === layer)
              .map(({ x, length, start }) => (
                <path key={x} d={`M${x} ${160 - gap}V700`} strokeDasharray={`${length} ${gap - length}`} strokeDashoffset={start} />
              ))}
          </motion.g>
        ))}
      </g>
      {/* Zeminde açılıp sönen küçük halkalar ve sıçrayan damlalar */}
      {drops.map(({ x, y }, index) => {
        const again = { duration: 0.55 + (index % 3) * 0.12, delay: index * 0.09, repeat: Infinity };
        return (
          <g key={x} transform={`translate(${x} ${y})`}>
            <motion.ellipse
              rx="9"
              ry="2.2"
              className="fill-none stroke-on-dark"
              strokeWidth="0.7"
              initial={{ opacity: still ? 0.3 : 0 }}
              animate={still ? {} : { scale: [0.2, 1], opacity: [0.55, 0] }}
              transition={{ ...again, ease: "easeOut" }}
            />
            <motion.circle
              r="0.9"
              className="fill-on-dark"
              initial={{ opacity: 0 }}
              animate={still ? {} : { x: [0, index % 2 ? 5 : -5, index % 2 ? 9 : -9], y: [0, -8 - (index % 3) * 3, 0], opacity: [0, 0.6, 0] }}
              transition={again}
            />
          </g>
        );
      })}
    </motion.g>
  );
}

// Buhar tanecikleri: duşun içinden doğar, hepsi tavandaki menfezde (155,38) toplanır
const vent = { x: 155, y: 38 };
const puffs = [
  { x: 235, y: 560, size: 1 }, { x: 300, y: 470, size: 1.2 }, { x: 200, y: 420, size: 0.9 }, { x: 330, y: 590, size: 1.1 },
  { x: 265, y: 360, size: 1 }, { x: 180, y: 540, size: 1.1 }, { x: 320, y: 330, size: 0.85 }, { x: 225, y: 270, size: 0.8 },
];
const rise = 5.6; // bir taneciğin menfeze varma süresi (saniye)

// Duş kapanınca buhar 3 saniye daha çekilir, sonra fan durur
function Steam() {
  const still = useReducedMotion();
  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: still ? 0 : 1.5 } }}
      exit={{ opacity: 0, transition: { delay: 2.2, duration: still ? 0 : 0.8 } }}
    >
      {/* Camın arkasında duran hafif pus */}
      <ellipse cx="290" cy="430" rx="190" ry="330" fill="url(#tour-mist)" opacity="0.7" />
      {puffs.map(({ x, y, size }, index) => {
        const toVent = { x: vent.x - x, y: vent.y - y };
        return (
          <g key={x} transform={`translate(${x} ${y})`}>
            <motion.ellipse
              rx={62 * size}
              ry={78 * size}
              fill="url(#tour-mist)"
              initial={{ opacity: 0 }}
              animate={
                still
                  ? { opacity: 0.7, x: toVent.x * 0.4, y: toVent.y * 0.4 }
                  : {
                      opacity: [0, 0.9, 0.9, 0],
                      x: [0, index % 2 ? 14 : -12, toVent.x * 0.6, toVent.x],
                      y: [0, toVent.y * 0.3, toVent.y * 0.75, toVent.y],
                      scaleX: [0.6, 1, 0.9, 0.45],
                      scaleY: [0.5, 1, 0.8, 0.12],
                    }
              }
              transition={
                still ? { duration: 0 } : { duration: rise, delay: (index * rise) / puffs.length, repeat: Infinity, ease: "linear" }
              }
            />
          </g>
        );
      })}
    </motion.g>
  );
}

// Aynanın buğusu: üst üste binen yumuşak lekeler. away: ortaya uzaklık (0 orta, 1 kenar)
const spots = Array.from({ length: 28 }, (_, index) => {
  const column = index % 7;
  const row = Math.floor(index / 7);
  return {
    x: 618 + column * 48.5 + ((index * 5) % 9) - 4,
    y: 222 + row * 58 + ((index * 7) % 13) - 6,
    size: 60 + ((index * 11) % 17),
    away: Math.min(1, Math.hypot((column - 3) / 3, (row - 1.5) / 3)),
  };
});

// 2 saniyede buğulanır; 2,5. saniyede ayna ısınır, buğu ortadan kenarlara çözülür
function Fog() {
  return (
    <motion.g exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
      {spots.map(({ x, y, size, away }, index) => {
        const clearing = 2.5 + away * 1.6;
        const end = clearing + 1.1;
        return (
          <motion.ellipse
            key={index}
            cx={x}
            cy={y}
            rx={size}
            ry={size * 0.9}
            fill="url(#tour-fog)"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: end, times: [0, 2 / end, clearing / end, 1], ease: "easeInOut" }}
          />
        );
      })}
    </motion.g>
  );
}

const full = "pointer-events-none absolute inset-0 size-full";

export function BathVisual() {
  const { house } = useHouse();
  const light = 0.4 + house.lamps.bath * 0.006; // karanlıkta su ve buhar da az seçilir

  return (
    <>
      <svg viewBox="0 0 1344 756" className={full} aria-hidden="true">
        <defs>
          <clipPath id="tour-shower"><path d={showerArea} /></clipPath>
          <clipPath id="tour-water"><path d={waterArea} /></clipPath>
          <clipPath id="tour-mirror"><rect x="618" y="218" width="291" height="183" /></clipPath>
          <radialGradient id="tour-wet">
            <stop offset="0" stopColor="color-mix(in srgb, var(--accent) 20%, black)" stopOpacity="0.3" />
            <stop offset="0.6" stopColor="color-mix(in srgb, var(--accent) 20%, black)" stopOpacity="0.16" />
            <stop offset="1" stopColor="color-mix(in srgb, var(--accent) 20%, black)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="tour-mist">
            <stop offset="0" stopColor="var(--on-dark)" stopOpacity="0.32" />
            <stop offset="0.5" stopColor="var(--on-dark)" stopOpacity="0.13" />
            <stop offset="1" stopColor="var(--on-dark)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="tour-fog">
            <stop offset="0" stopColor="var(--on-dark)" stopOpacity="0.42" />
            <stop offset="0.5" stopColor="var(--on-dark)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--on-dark)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g opacity={light}>
          <g clipPath="url(#tour-shower)">
            <AnimatePresence>
              {house.shower && <Water key="water" />}
              {house.shower && <Steam key="steam" />}
            </AnimatePresence>
          </g>
          {/* Odaya duş açıkken dönülürse ayna zaten temizdir: initial={false} */}
          <g clipPath="url(#tour-mirror)" opacity={light}>
            <AnimatePresence initial={false}>{house.shower && <Fog key="fog" />}</AnimatePresence>
          </g>
        </g>
      </svg>

      {/* "overlay" karışımı duvarı ısıtır, siyah metali siyah bırakır */}
      <svg viewBox="0 0 1344 756" className={`${full} mix-blend-overlay`} aria-hidden="true">
        <Heat x={442} y={235} width={124} height={352} on={house.towelRail} level={1} />
      </svg>
    </>
  );
}
