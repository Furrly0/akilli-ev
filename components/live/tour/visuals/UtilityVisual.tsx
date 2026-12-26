"use client";

import { AnimatePresence, animate, motion, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { rinseStart, spinStart, washProgress } from "../../devices/visuals/Washer";
import { useHouse } from "../../HouseProvider";
import { Heat } from "./Heat";

// Bataryanın yeşili: ana rengin parlak tonu
const green = "oklch(from var(--primary) 0.85 0.17 h)";
const amber = "var(--accent)";
// Islak taşın ve tamburun gölgesi
const shade = "black";

// Eviriciden çıkan kablolar: başladığı yer, yönü (derece) ve uzunluğu
const cables = [
  { x: 672, y: 443, angle: -90, length: 59 }, // bataryadan yukarı
  { x: 700, y: 410.5, angle: 0, length: 27 }, // sağdaki kabloya
  { x: 727, y: 410.5, angle: -90, length: 229 }, // yukarı, eve
  { x: 727, y: 410.5, angle: 90, length: 56 }, // aşağı, bataryanın yanına
];
const gap = 38; // iki ışık arasındaki yol

// Kablolarda akan ışık. back: elektrik gelince ters yöne akar ve söner
function Flow({ back = false }: { back?: boolean }) {
  const still = useReducedMotion();
  const color = back ? green : amber;
  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: back ? [0, 1, 1, 0] : 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      transition={back ? { duration: 3.6, times: [0, 0.15, 0.65, 1] } : { duration: 0.6 }}
      stroke={color}
      strokeLinecap="round"
    >
      {/* Eviriciden sağdaki kabloya inen kısa kıvrım */}
      <path d="M694 384V400Q695 409 706 410.5" className="fill-none" strokeWidth="1.2" opacity="0.6" />
      {cables.map(({ x, y, angle, length }, index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <path d={`M0 0H${length}`} strokeWidth="9" opacity="0.08" />
          <path d={`M0 0H${length}`} strokeWidth="1" opacity="0.4" />
          <clipPath id={`tour-cable-${index}${back ? "-back" : ""}`}>
            <rect y="-4" width={length} height="8" />
          </clipPath>
          <g clipPath={`url(#tour-cable-${index}${back ? "-back" : ""})`}>
            <motion.g
              strokeDasharray={`12 ${gap - 12}`}
              animate={still ? {} : { x: back ? [gap, 0] : [0, gap] }}
              transition={{ duration: 0.6, repeat: back ? 6 : Infinity, ease: "linear" }}
            >
              <path d={`M${-gap} 0H${length}`} strokeWidth="5" opacity="0.3" />
              <path d={`M${-gap} 0H${length}`} strokeWidth="1.8" />
              <path d={`M${-gap} 0H${length}`} className="stroke-on-dark" strokeWidth="0.7" opacity="0.8" />
            </motion.g>
          </g>
        </g>
      ))}
    </motion.g>
  );
}

// Bataryanın ön yüzündeki ışık çizgisi: nefes alır, kesintide amber olur ve hızlanır
function BatteryLight({ grid, dim }: { grid: boolean; dim: number }) {
  const still = useReducedMotion();
  const color = grid ? green : amber;
  return (
    <g>
      <radialGradient id="tour-battery">
        <stop offset="0" stopColor={color} stopOpacity="0.55" />
        <stop offset="0.45" stopColor={color} stopOpacity="0.18" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
      {/* Fotoğraftaki yeşil çizginin üstünü örter */}
      <path d="M672 483.5V564.5" stroke={color} strokeWidth={grid ? 1.6 : 2.8} strokeLinecap="round" />
      <motion.g
        key={String(grid)} // renk değişince nefes yeni hızıyla baştan başlar
        initial={{ opacity: 0.7 }}
        animate={still ? {} : { opacity: [0.25, 1, 0.25] }}
        transition={{ duration: grid ? 5 : 1.3, repeat: Infinity, ease: "easeInOut" }}
      >
        <ellipse cx="672" cy="524" rx={grid ? 24 : 42} ry={grid ? 56 : 66} fill="url(#tour-battery)" opacity={dim} />
        <path d="M672 484V564" stroke={color} strokeWidth="6" strokeLinecap="round" opacity="0.25" />
        <path d="M672 485V563" className="stroke-on-dark" strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
      </motion.g>
    </g>
  );
}

const washSeconds = 30; // Washer.tsx ile aynı süre

// Camın içindeki çamaşırlar (cam: merkezi 0,0 olan 10 birimlik daire)
const clothes = [
  { d: "M-9 2Q-10 -7 -2 -9Q4 -6 1 0Q-3 6 -9 2Z", color: "var(--secondary)" },
  { d: "M-2 -9Q7 -10 9.5 -1Q7 4 2 2Q-3 -3 -2 -9Z", color: "color-mix(in srgb, var(--error) 25%, var(--secondary))" },
  { d: "M-2 0Q5 -1 9 3Q5 10 -2 9.5Q-5 4 -2 0Z", color: "var(--on-dark)" },
  { d: "M-9.5 2Q-3 0 0 5Q-2 10 -6 8Z", color: "var(--muted)" },
];

function WasherDrum({ light }: { light: number }) {
  const { house, change } = useHouse();
  const still = useReducedMotion();

  // Yıkamayı burada da ilerletir; odadan çıkıp dönünce kaldığı yerden sürer
  useEffect(() => {
    const now = washProgress.get();
    if (!house.washer) {
      if (now < 1) washProgress.set(0); // yarıda durduruldu
      return;
    }
    const start = now < 1 ? now : 0;
    washProgress.set(start);
    const wash = animate(washProgress, 1, { duration: washSeconds * (1 - start), ease: "linear" });
    return () => wash.stop();
  }, [house.washer]);

  useMotionValueEvent(washProgress, "change", (value) => {
    if (value === 1) change({ washer: false });
  });

  // Yıkarken ağır, durularken ters yöne, sıkarken hızlı döner
  const turn = useTransform(washProgress, [0, rinseStart, spinStart, 1], [0, 2160, 1440, 3600]);

  return (
    <g className="transition-opacity duration-500" style={{ opacity: house.washer ? 1 : 0 }}>
      <clipPath id="tour-drum"><circle r="10" /></clipPath>
      {/* Tamburun derinliği: üstü ve kenarı karanlık */}
      <radialGradient id="tour-drum-depth" cx="0.55" cy="0.62" r="0.62">
        <stop offset="0.3" stopColor={shade} stopOpacity="0.15" />
        <stop offset="1" stopColor={shade} stopOpacity="0.95" />
      </radialGradient>
      {/* Yandan görünen cam: daire, fotoğraftaki elips kadar basılır */}
      <g transform="translate(959 582) rotate(-6) scale(1.6 4.1)">
        <g clipPath="url(#tour-drum)">
          <motion.g style={{ rotate: still ? 0 : turn }}>
            <circle r="10" fill={shade} />
            {clothes.map(({ d, color }) => (
              <path key={d} d={d} fill={color} opacity="0.85" />
            ))}
            {/* Kumaş kıvrımları */}
            <path d="M-6 -5Q-4 -3 -5 1M4 -7Q3 -3 6 -1M1 3Q4 4 3 8M-6 4Q-3 5 -3 8" className="fill-none stroke-dark/40" strokeWidth="0.8" />
          </motion.g>
          <circle r="10" fill={shade} opacity={0.75 - 0.45 * light} />
          <circle r="10" fill="url(#tour-drum-depth)" />
          {/* Camdaki yansıma yerinden oynamaz */}
          <path d="M-7.5 -2Q-6.5 -7 -2 -8.4Q-5.5 -5 -5.6 -1Z" className="fill-on-dark" opacity={0.3 * light} />
        </g>
      </g>
      {/* Makinenin küçük ekranında ilerleme */}
      <path d="M971.5 512.5L984 516" className="stroke-accent/30" strokeWidth="1.3" />
      <motion.path d="M971.5 512.5L984 516" className="stroke-accent" strokeWidth="1.3" style={{ pathLength: washProgress }} />
    </g>
  );
}

// Su birikintisi: makinenin önünden yer süzgecine
const puddle =
  "M935 668C924 667 908 675 894 683C878 681 864 690 860 701C852 706 843 710 838 716C834 723 845 728 856 726" +
  "C867 728 873 737 890 738C912 748 938 740 954 745C974 751 990 744 998 733Z";

const nearEdge = "M838 716C834 723 845 728 856 726C867 728 873 737 890 738C912 748 938 740 954 745C974 751 990 744 998 733";

// Suyun üstündeki parlak yerler: önce geniş duvar yansıması, sonra lambaların küçük parıltıları
const shines = [
  { x: 895, y: 706, rx: 62, ry: 22, opacity: 0.55 },
  { x: 930, y: 731, rx: 48, ry: 9, opacity: 0.5 },
  { x: 900, y: 699, rx: 20, ry: 2.6, opacity: 0.9 },
  { x: 921, y: 723, rx: 26, ry: 3, opacity: 0.9 },
  { x: 866, y: 712, rx: 11, ry: 1.8, opacity: 0.8 },
];

function Puddle({ light }: { light: number }) {
  const still = useReducedMotion();
  return (
    <motion.g
      style={{ originX: 1, originY: 0.5 }} // makineden dışarı doğru büyür
      initial={{ opacity: 0, scale: still ? 1 : 0.25 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: still ? 0 : 2.6, ease: "easeOut", opacity: { duration: still ? 0 : 0.8 } }}
    >
      <clipPath id="tour-puddle"><path d={puddle} /></clipPath>
      <filter id="tour-puddle-edge"><feGaussianBlur stdDeviation="0.9" /></filter>
      <linearGradient id="tour-puddle-tone" gradientUnits="userSpaceOnUse" x1="966" y1="701" x2="880" y2="722">
        <stop offset="0" stopColor={shade} stopOpacity="0.5" />
        <stop offset="0.4" stopColor={shade} stopOpacity="0.24" />
        <stop offset="1" stopColor={shade} stopOpacity="0.2" />
      </linearGradient>
      <radialGradient id="tour-puddle-shine">
        <stop offset="0" stopColor="var(--on-dark)" stopOpacity="0.85" />
        <stop offset="0.4" stopColor="var(--on-dark)" stopOpacity="0.35" />
        <stop offset="1" stopColor="var(--on-dark)" stopOpacity="0" />
      </radialGradient>

      {/* Islak zemin koyulaşır, makinenin yansıması en koyu yerdir */}
      <path d={puddle} fill="url(#tour-puddle-tone)" filter="url(#tour-puddle-edge)" />
      <g clipPath="url(#tour-puddle)">
        <motion.g
          opacity={light}
          animate={still ? {} : { x: [-5, 5, -5] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          {shines.map(({ x, y, rx, ry, opacity }) => (
            <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} fill="url(#tour-puddle-shine)" opacity={opacity} />
          ))}
        </motion.g>
        {/* Suyun kalınlığı: yalnız bize bakan kenarda ince, kesik kesik ışık */}
        <path d={nearEdge} className="fill-none stroke-on-dark" strokeWidth="1.6" strokeDasharray="22 7 40 12" opacity={0.45 * light} />
      </g>
    </motion.g>
  );
}

// Su vanası: motorun üstündeki amber ışık; çizgi boruya dik gelince vana kapalıdır
function Valve({ leak }: { leak: boolean }) {
  const still = useReducedMotion();
  return (
    <g transform="translate(819 440.5)" className="transition-opacity duration-300" style={{ opacity: leak ? 1 : 0 }}>
      <radialGradient id="tour-valve">
        <stop offset="0" stopColor={amber} stopOpacity="0.5" />
        <stop offset="0.4" stopColor={amber} stopOpacity="0.2" />
        <stop offset="1" stopColor={amber} stopOpacity="0" />
      </radialGradient>
      <circle r="28" fill="url(#tour-valve)" />
      <circle r="5" className="fill-dark stroke-accent" strokeWidth="1.2" />
      <motion.path
        d="M-3 0H3"
        className="stroke-accent"
        strokeWidth="1.6"
        initial={false}
        animate={{ rotate: leak ? 90 : 0 }}
        transition={{ duration: still ? 0 : 0.9, delay: still ? 0 : 0.4 }}
      />
    </g>
  );
}

export function UtilityVisual() {
  const { house } = useHouse();
  const { grid, leak } = house;
  const light = 0.35 + house.lamps.utility * 0.0065; // yansımalar odanın ışığı kadar parlak
  const dim = 1 - house.lamps.utility * 0.005; // oda aydınlıkken küçük ışıklar az seçilir

  // Ters akış yalnız bir kesintiden sonra görünür, odaya ilk girişte değil
  const [wasCut, setWasCut] = useState(!grid);
  if (!grid && !wasCut) setWasCut(true);

  return (
    <svg viewBox="0 0 1344 756" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      <BatteryLight grid={grid} dim={dim} />
      <AnimatePresence>
        {!grid && <Flow key="out" />}
        {grid && wasCut && <Flow key="back" back />}
      </AnimatePresence>

      <WasherDrum light={light} />
      <AnimatePresence>{leak && <Puddle key="puddle" light={light} />}</AnimatePresence>
      <Valve leak={leak} />

      {/* Soldaki petek, fotoğraftaki eğimiyle */}
      <g transform="matrix(1 -0.31 0 1 163 563)">
        <Heat x={0} y={0} width={161} height={185} on={house.heat > 17} level={(house.heat - 17) / 9} />
      </g>
    </svg>
  );
}
