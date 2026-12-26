"use client";

import { AnimatePresence, motion, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";
import { heatOven, ovenTemp, roomTemp } from "../../devices/visuals/OvenGlow";
import { useHouse } from "../../HouseProvider";
import { Heat } from "./Heat";

// Kor ve sıcak ışık rengi: amber ile kırmızının karışımı
const ember = "color-mix(in srgb, var(--accent) 60%, var(--error))";
const warm = "color-mix(in srgb, var(--accent) 80%, var(--error))";
const tray = "color-mix(in srgb, var(--error) 35%, var(--dark))"; // ışığın önünde koyu duran tepsi

// Davlumbazın ışığı: mutfağın aydınlık fotoğrafı, yalnız davlumbazın altında görünür
const hoodMask =
  "radial-gradient(ellipse 8.5% 15% at 72.6% 51%, black 0%, rgb(0 0 0 / 0.7) 45%, transparent 100%), " +
  "linear-gradient(transparent 46%, black 47%)";

// Fırının camındaki kor. Sıcaklığı tabletteki fırın ayarıyla aynı yerden okur.
function Oven({ dim }: { dim: number }) {
  const { house } = useHouse();
  const instant = useReducedMotion() ?? false;
  useEffect(() => heatOven(house.oven, instant), [house.oven, instant]);
  const glow = useTransform(ovenTemp, [roomTemp, 150, 250], [0, 0.75, 1]);

  return (
    <motion.g style={{ opacity: glow }}>
      <radialGradient id="tour-oven" cy="0.3" r="0.8">
        <stop offset="0" stopColor={ember} stopOpacity="0.8" />
        <stop offset="0.6" stopColor={ember} stopOpacity="0.4" />
        <stop offset="1" stopColor={ember} stopOpacity="0.12" />
      </radialGradient>

      {/* Dolaba ve adanın üstüne düşen ışık */}
      <ellipse cx="595" cy="440" rx="62" ry="26" fill="url(#tour-warm)" opacity={0.45 * dim} />
      <ellipse cx="610" cy="470" rx="85" ry="9" fill="url(#tour-warm)" opacity={0.4 * dim} />

      {/* İç cam: tepsi ve yemek, ışığın önünde koyu durur */}
      <rect x="560" y="387" width="71" height="49" fill="url(#tour-warm)" opacity="0.25" />
      <rect x="570" y="391" width="51" height="32.5" rx="1" fill="url(#tour-oven)" />
      <path d="M584 407.5Q586 401 595.5 401T607 407.5Z" fill={tray} opacity="0.8" />
      <path d="M571 408.3H620" stroke={tray} strokeWidth="1" />
      {/* Üstteki rezistans */}
      <g className="fill-none stroke-accent" strokeLinecap="round">
        <path d="M575 393.8H616" strokeWidth="3.5" opacity="0.25" />
        <path d="M575 393.8H616" strokeWidth="0.9" opacity="0.9" />
      </g>
    </motion.g>
  );
}

// Buhar tanecikleri: x yeri, yana kayması ve büyüklüğü farklı, hepsi davlumbazda toplanır
const puffs = [
  { x: -11, drift: 5, size: 1 },
  { x: 6, drift: -7, size: 0.8 },
  { x: -2, drift: 8, size: 1.15 },
  { x: 12, drift: -4, size: 0.9 },
  { x: -7, drift: -6, size: 1.1 },
  { x: 3, drift: 6, size: 0.85 },
  { x: 9, drift: 3, size: 1 },
  { x: -4, drift: -8, size: 0.95 },
  { x: 1, drift: 5, size: 1.1 },
  { x: -9, drift: 3, size: 0.9 },
];
const rise = 3.2; // bir taneciğin davlumbaza varma süresi (saniye)

function Steam() {
  const still = useReducedMotion();
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.8 }}>
      <radialGradient id="tour-steam">
        <stop offset="0" stopColor="var(--surface)" stopOpacity="0.45" />
        <stop offset="0.5" stopColor="var(--surface)" stopOpacity="0.22" />
        <stop offset="1" stopColor="var(--surface)" stopOpacity="0" />
      </radialGradient>
      {puffs.map(({ x, drift, size }, index) => (
        <g key={x} transform={`translate(${972 + x} 428)`}>
          <motion.ellipse
            rx={17 * size}
            ry={30 * size}
            fill="url(#tour-steam)"
            initial={{ opacity: 0 }}
            animate={
              still
                ? { opacity: 0.8, x: drift, y: -8 - index * 6 }
                : {
                    opacity: [0, 1, 0.9, 0],
                    x: [0, drift, -drift * 0.5, -x * 0.6],
                    y: [0, -12, -50, -70],
                    scaleX: [0.6, 1, 1.3, 0.7],
                    scaleY: [0.4, 0.9, 1.1, 0.7],
                  }
            }
            transition={
              still
                ? { duration: 0 }
                : { duration: rise, times: [0, 0.17, 0.7, 1], delay: (index * rise) / puffs.length, repeat: Infinity, ease: "linear" }
            }
          />
        </g>
      ))}
    </motion.g>
  );
}

// Ocağın üstündeki koyu çelik tencere: yandan ışık alır, içinde su kaynar
function Pot() {
  return (
    <g>
      <linearGradient id="tour-pot">
        <stop offset="0" stopColor="black" />
        <stop offset="0.22" stopColor="color-mix(in srgb, var(--dark) 55%, var(--muted))" />
        <stop offset="0.34" stopColor="color-mix(in srgb, var(--muted) 60%, var(--on-dark))" />
        <stop offset="0.5" stopColor="color-mix(in srgb, var(--dark) 70%, var(--muted))" />
        <stop offset="1" stopColor="black" />
      </linearGradient>
      <ellipse cx="972" cy="449" rx="21" ry="3.4" className="fill-dark/60" />
      <path d="M948.5 430.5h6M989.5 430.5h6" className="stroke-dark" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M954 427V445.5Q954 449 972 449T990 445.5V427Z" fill="url(#tour-pot)" />
      <ellipse cx="972" cy="427" rx="18" ry="2.9" className="fill-muted" />
      <ellipse cx="972" cy="427.4" rx="16.6" ry="2.3" className="fill-dark" />
      <ellipse cx="970" cy="427.8" rx="11" ry="1.1" className="fill-on-dark" opacity="0.18" />
    </g>
  );
}

export function KitchenVisual() {
  const { house } = useHouse();
  const dim = 1 - house.lamps.kitchen * 0.006; // oda aydınlıkken küçük ışıklar az seçilir
  // Davlumbaz ocakla yanar, ocak sönünce 1 saniye daha açık kalır
  const hood = { opacity: house.hob ? 1 : 0, transitionDelay: house.hob ? "300ms" : "1000ms" };

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          ...hood,
          background: "url(/gorseller/oda/kitchen-acik.avif) 0 0 / 100% 100%",
          maskImage: hoodMask,
          maskComposite: "intersect",
        }}
      />
      <svg viewBox="0 0 1344 756" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <radialGradient id="tour-warm">
          <stop offset="0" stopColor={warm} />
          <stop offset="0.5" stopColor={warm} stopOpacity="0.35" />
          <stop offset="1" stopColor={warm} stopOpacity="0" />
        </radialGradient>

        <Oven dim={dim} />

        {/* Davlumbazın iki küçük lambası ve tezgâha vuran sıcak ışık */}
        <g className="transition-opacity duration-700" style={hood}>
          <ellipse cx="957" cy="349.5" rx="9" ry="1.3" className="fill-on-dark" />
          <ellipse cx="999" cy="348.5" rx="9" ry="1.3" className="fill-on-dark" />
          <ellipse cx="978" cy="350" rx="46" ry="9" fill="url(#tour-warm)" opacity="0.5" />
          <ellipse cx="972" cy="450" rx="75" ry="15" fill="url(#tour-warm)" opacity={0.45 * dim} />
        </g>

        {/* İndüksiyon halkası: camın altından gelen kor */}
        <g className="transition-opacity duration-700" style={{ opacity: house.hob ? 1 : 0 }}>
          <ellipse cx="972" cy="448.3" rx="27" ry="5" fill="url(#tour-warm)" opacity="0.3" />
          <ellipse cx="972" cy="448.3" rx="19" ry="2.9" fill={ember} opacity="0.14" />
          <ellipse cx="972" cy="448.3" rx="19" ry="2.9" className="fill-none" stroke={ember} strokeWidth="1.2" />
          <ellipse cx="972" cy="448.3" rx="11" ry="1.6" className="fill-none" stroke={ember} strokeWidth="0.7" opacity="0.7" />
        </g>
        <g className="transition-opacity duration-500" style={{ opacity: house.hob ? 1 : 0 }}>
          <Pot />
        </g>
        <AnimatePresence>{house.hob && <Steam key="steam" />}</AnimatePresence>

        {/* Pencerenin altındaki petek, fotoğraftaki eğimiyle */}
        <g transform="matrix(1 0.46 0 1 1085 526)">
          <Heat x={0} y={0} width={156} height={92} on={house.heat > 17} level={(house.heat - 17) / 9} />
        </g>
      </svg>
    </>
  );
}
