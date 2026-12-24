"use client";

import { useHouse } from "../../HouseProvider";
import type { Robot as RobotState } from "../../state";
import { Robot } from "./Robot";

// Gövdenin grileri: sitenin koyu rengi, neredeyse renksiz ve istenen açıklıkta
const gray = (light: number) => `oklch(from var(--dark) ${light} 0.008 h)`;

// Durum ışığı: çalışırken yeşilimsi beyaz, duraklayınca amber, yuvada sönük
const lights: Record<RobotState, string> = { running: "fill-secondary", paused: "fill-accent", dock: "fill-muted" };

export function Robots({ daylight }: { daylight: number }) {
  const { house } = useHouse();
  // Robotun aldığı ışık (0-1): gündüz tam, akşam odanın lambası kadar
  const lightFrom = (lamp: number) => daylight + (1 - daylight) * (lamp / 100);
  const living = lightFrom(house.lamps.living);
  const kitchen = lightFrom(house.lamps.kitchen);
  const garden = lightFrom(house.lamps.garden);

  return (
    <>
      <defs>
        <radialGradient id="robot-shadow">
          <stop offset="0.45" stopColor={gray(0.12)} stopOpacity="0.6" />
          <stop offset="1" stopColor={gray(0.12)} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="robot-side">
          <stop offset="0" stopColor={gray(0.46)} />
          <stop offset="0.35" stopColor={gray(0.33)} />
          <stop offset="1" stopColor={gray(0.2)} />
        </linearGradient>
        <linearGradient id="robot-top" x2="1" y2="1">
          <stop offset="0" stopColor={gray(0.6)} />
          <stop offset="0.5" stopColor={gray(0.43)} />
          <stop offset="1" stopColor={gray(0.33)} />
        </linearGradient>
      </defs>
      <Robot robot="mower" turns trailWidth={38} light={[garden, garden]}>
        <MowerBody state={house.mower} />
      </Robot>
      <Robot robot="vacuum" waiting={house.bell} trailWidth={26} light={[living, kitchen]}>
        <VacuumBody state={house.bell && house.vacuum === "running" ? "paused" : house.vacuum} />
      </Robot>
    </>
  );
}

// Gövdenin üstüne binen karanlık: koyuluğunu Robot verir
const shade = { opacity: "var(--shade)" };

// 0,0 robotun yere değdiği alt orta noktadır; çizim yukarı doğru çıkar
function VacuumBody({ state }: { state: RobotState }) {
  const outline = "M-15-9.6A15 5.4 0 0 1 15-9.6V-5.6A15 5.4 0 0 1-15-5.6Z";
  return (
    <>
      <ellipse cx="1.5" cy="-4.4" rx="19" ry="7" fill="url(#robot-shadow)" />
      {/* Yan yüz ve tampon çizgisi */}
      <path d={outline} fill="url(#robot-side)" />
      <path d="M-15-7.4A15 5.4 0 0 0 15-7.4" fill="none" stroke={gray(0.14)} strokeWidth="0.5" />
      {/* Üst kapak, kenar parıltısı ve iç halka */}
      <ellipse cy="-9.6" rx="15" ry="5.4" fill="url(#robot-top)" stroke={gray(0.68)} strokeWidth="0.3" />
      <ellipse cy="-9.6" rx="12.2" ry="4.3" fill="none" stroke={gray(0.3)} strokeWidth="0.35" />
      {/* Lidar kubbesi: çevresini görerek yolunu bulur */}
      <path d="M-4.2-12.6V-10.6A4.2 1.6 0 0 0 4.2-10.6V-12.6Z" fill="url(#robot-side)" />
      <ellipse cy="-12.6" rx="4.2" ry="1.6" fill={gray(0.52)} stroke={gray(0.7)} strokeWidth="0.25" />
      <path d={outline} fill={gray(0.13)} style={shade} />
      <ellipse cx="0" cy="-6.6" rx="1.3" ry="0.5" className={`${lights[state]} transition-colors`} />
    </>
  );
}

// Sağa bakar: arkada büyük tekerlek, önde küçük tekerlek
function MowerBody({ state }: { state: RobotState }) {
  const outline = "M-24-11C-24-18-17-23-6-23C8-23 20-18.5 24.5-11.5C25.5-8 24-4.5 20-4H-19C-23-4-24-7-24-11Z";
  return (
    <>
      <ellipse cx="2" cy="-3.6" rx="29" ry="8" fill="url(#robot-shadow)" />
      <path d={outline} fill="url(#robot-side)" />
      {/* Üst kabuk yukarıdan ışık alır */}
      <path
        d="M-23.5-13C-22.5-19-16-23-6-23C8-23 20-18.5 24-12C18-9.5 8-8.6-4-8.8C-14-9-22-10-23.5-13Z"
        fill="url(#robot-top)"
        stroke={gray(0.66)}
        strokeWidth="0.3"
      />
      <path d="M-15-15.5C-14-19-9-21-3-21C5-21 11-18.5 14-15C8-13.4-8-13-15-15.5Z" fill={gray(0.3)} />
      <ellipse cx="-3" cy="-17.6" rx="2.2" ry="0.9" className="fill-error" />
      <circle cx="-13" cy="-6.6" r="6.2" fill={gray(0.2)} />
      <circle cx="-13" cy="-6.6" r="3.6" fill={gray(0.45)} />
      <circle cx="-13" cy="-6.6" r="1.1" fill={gray(0.16)} />
      <circle cx="15.5" cy="-3.2" r="3" fill={gray(0.2)} />
      <circle cx="15.5" cy="-3.2" r="1.3" fill={gray(0.36)} />
      <g fill={gray(0.13)} style={shade}>
        <path d={outline} />
        <circle cx="-13" cy="-6.6" r="6.2" />
        <circle cx="15.5" cy="-3.2" r="3" />
      </g>
      <ellipse cx="21.5" cy="-9" rx="1.4" ry="0.8" className={`${lights[state]} transition-colors`} />
    </>
  );
}
