"use client";

import { useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useHouse } from "../../HouseProvider";
import { carKeys, type CarKey } from "../../state";
import { cars, type Box } from "../cars";

const startLimit = 2500; // klip bu kadar ms'de başlamazsa yumuşak geçişle yetinilir
const full = "absolute inset-0 size-full";

// Otoparkın hareketli katmanı: farlar, şarj ışığı ve arabanın çıkıp dönmesi
export function CarportVisual() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <Cars />
      <ChargeGlow />
    </div>
  );
}

// Araba kadrajdan sürülerek çıkar, geri geri park olur
function Cars() {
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
          <Frame src={cars[key].lights} box={cars[key].box} shown={key === house.myCar} />
          <Frame src={cars[key].empty} box={cars[key].box} shown={key === emptyCar} />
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

// Fotoğrafın yalnız arabanın durduğu parçası; altındaki otopark fotoğrafıyla aynı hizada durur
function Frame({ src, box, shown }: { src: string; box: Box; shown: boolean }) {
  return (
    <div
      className={`absolute transition-opacity duration-400 ${shown ? "opacity-100" : "opacity-0"}`}
      style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}
    >
      <Image src={src} alt="" fill sizes="(width >= 64rem) 22rem, 40vw" />
    </div>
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
