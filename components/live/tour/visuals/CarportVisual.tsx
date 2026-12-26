"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useHouse } from "../../HouseProvider";
import { carKeys, type CarKey } from "../../state";
import { cars, ready } from "../cars";

const startLimit = 1200; // klip bu kadar ms'de başlamazsa yumuşak geçişle yetinilir
const full = "absolute inset-0 size-full";

// Otoparkın hareketli katmanı: farlar, şarj ışığı ve arabanın çıkıp dönmesi
export function CarportVisual() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {ready ? <RealCars /> : <DrawnCars />}
      <ChargeGlow />
    </div>
  );
}

// Gerçek kareler ve klipler: araba kadrajdan sürülerek çıkar, geri geri park olur
function RealCars() {
  const { house } = useHouse();
  const still = useReducedMotion();
  const [seen, setSeen] = useState(house.carOut);
  const [clip, setClip] = useState<{ car: CarKey; way: "leave" | "back" } | null>(null);
  const [started, setStarted] = useState(false);

  // Araba yola çıkınca ya da dönünce klibi hazırla (seçim değiştiyse ve hareket azaltmada klip yok)
  if (seen !== house.carOut) {
    const car = house.carOut ?? seen;
    setSeen(house.carOut);
    setStarted(false);
    setClip(car && car === house.myCar && !still ? { car, way: house.carOut ? "leave" : "back" } : null);
  }

  // Klip geç kalırsa vazgeç; alttaki kare 400 ms'de değişir
  useEffect(() => {
    if (!clip || started) return;
    const timer = setTimeout(() => setClip(null), startLimit);
    return () => clearTimeout(timer);
  }, [clip, started]);

  // Klip başlayana kadar alttaki kare eski hâlinde bekler
  const waiting = clip && !started;
  const emptyCar = waiting ? (clip.way === "back" ? clip.car : null) : house.carOut;

  return (
    <>
      {carKeys.map((key) => (
        <div key={key}>
          <Frame src={cars[key].lights} shown={key === house.myCar} />
          <Frame src={cars[key].empty} shown={key === emptyCar} />
        </div>
      ))}
      {clip && (
        <video
          key={cars[clip.car][clip.way]}
          src={cars[clip.car][clip.way]}
          autoPlay
          muted
          playsInline
          preload="auto"
          onPlaying={() => setStarted(true)}
          onEnded={() => setClip(null)}
          onError={() => setClip(null)}
          className={`${full} object-cover ${started ? "" : "opacity-0"}`}
        />
      )}
    </>
  );
}

function Frame({ src, shown }: { src: string; shown: boolean }) {
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes="(width >= 64rem) 60rem, 100vw"
      className={`object-cover transition-opacity duration-400 ${shown ? "opacity-100" : "opacity-0"}`}
    />
  );
}

// Klipler gelene kadar: farlar parlar, akşam biraz kararır ve arabanın üstüne yumuşak bir gölge iner
function DrawnCars() {
  const { house } = useHouse();
  const still = useReducedMotion();
  const time = (duration: number, delay = 0) => (still ? { duration: 0 } : { duration, delay });

  return (
    <>
      <motion.div
        initial={false}
        animate={{ opacity: house.carOut ? 0.35 : 0 }}
        transition={time(1.2, house.carOut ? 0.5 : 0)}
        className="absolute inset-0 bg-dark mix-blend-multiply"
      />
      {carKeys.map((key) => {
        const { body, lamps } = cars[key];
        const out = house.carOut === key;
        const lit = house.myCar === key;
        return (
          <div key={key}>
            <motion.svg
              viewBox="0 0 1344 756"
              initial={false}
              animate={{ opacity: out ? 0.85 : 0 }}
              transition={time(1.2, out ? 0.7 : 0)}
              className={`${full} mix-blend-multiply`}
            >
              <radialGradient id={`carport-shade-${key}`}>
                <stop offset="0.35" stopColor="var(--dark)" />
                <stop offset="1" stopColor="var(--dark)" stopOpacity="0" />
              </radialGradient>
              <ellipse cx={body.x} cy={body.y} rx={body.rx} ry={body.ry} fill={`url(#carport-shade-${key})`} />
            </motion.svg>
            <motion.svg
              viewBox="0 0 1344 756"
              initial={false}
              animate={{ opacity: out ? [0.8, 1, 1, 0] : lit ? 0.8 : 0 }}
              transition={out ? time(1.8) : time(0.5)}
              className={`${full} mix-blend-screen`}
            >
              <radialGradient id={`carport-lamp-${key}`}>
                <stop offset="0" stopColor="var(--surface)" stopOpacity="0.75" />
                <stop offset="0.25" stopColor="var(--surface)" stopOpacity="0.28" />
                <stop offset="1" stopColor="var(--surface)" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`carport-wet-${key}`}>
                <stop offset="0" stopColor="var(--surface)" stopOpacity="0.2" />
                <stop offset="1" stopColor="var(--surface)" stopOpacity="0" />
              </radialGradient>
              {lamps.map(({ shape, center: [x, y] }) => (
                <g key={shape}>
                  <ellipse cx={x} cy={y} rx="46" ry="24" fill={`url(#carport-lamp-${key})`} />
                  {/* Islak zemindeki kısa yansıma */}
                  <ellipse cx={x} cy="566" rx="36" ry="34" fill={`url(#carport-wet-${key})`} />
                  <path d={shape} fill="var(--surface)" />
                </g>
              ))}
            </motion.svg>
          </div>
        );
      })}
    </>
  );
}

// Şarj olan arabanın direği: tepesinde yeşil, yumuşak bir ışık
function ChargeGlow() {
  const { house } = useHouse();
  const [x, y] = cars[house.myCar].post;

  return (
    <svg
      viewBox="0 0 1344 756"
      className={`${full} mix-blend-screen transition-opacity duration-700 ${house.car ? "opacity-100" : "opacity-0"}`}
    >
      {/* Ana yeşilin parlak hâli */}
      <radialGradient id="carport-charge">
        <stop offset="0" stopColor="oklch(from var(--primary) 0.85 0.17 calc(h - 15))" stopOpacity="0.8" />
        <stop offset="0.35" stopColor="oklch(from var(--primary) 0.8 0.17 calc(h - 15))" stopOpacity="0.25" />
        <stop offset="1" stopColor="oklch(from var(--primary) 0.8 0.17 calc(h - 15))" stopOpacity="0" />
      </radialGradient>
      <ellipse cx={x} cy={y} rx="34" ry="30" fill="url(#carport-charge)" />
      <rect x={x - 7} y={y - 1.2} width="14" height="2.4" rx="1.2" fill="oklch(from var(--primary) 0.92 0.12 calc(h - 15))" />
    </svg>
  );
}
