"use client";

import { useHouse } from "./HouseProvider";

// Pencerelerin ev fotoğrafındaki (1074x756) köşeleri. Perde bu şeklin dışına taşmaz;
// salonda alt kenar kanepenin sırtını izler, böylece perde kanepenin arkasında kalır.
const windows = [
  { id: "living", lamp: "living", left: 316, right: 426, top: 354, bottom: 432, shape: "316,356 426,364.5 426,413 373,421.5 316,431" },
  { id: "balcony", lamp: "bedroom", left: 371, right: 397, top: 208, bottom: 295, shape: "371.8,210 396.8,209 396.8,294.5 371.8,294" },
] as const;

// Keten rengi: açık zemin + biraz kum tonu; pilelerin arası aynı rengin koyusu
const cloth = "color-mix(in oklab, var(--bg) 82%, color-mix(in oklab, var(--accent) 60%, var(--error)))";
const linen = `color-mix(in oklab, ${cloth} 94%, black)`;
const fold = `color-mix(in oklab, ${cloth} 78%, black)`;

export function Curtain() {
  const { house } = useHouse();
  // Kumaş kenardan ortaya doğru uzar: 0 tamamen toplanmış, 1 tamamen kapalı
  const closed = `scaleX(${house.curtain / 100})`;

  return (
    <svg aria-hidden="true" viewBox="0 0 1074 756" className="pointer-events-none absolute inset-0 size-full">
      <defs>
        {/* Pile: açık ve koyu şeritler yan yana tekrar eder */}
        <linearGradient id="curtain-fold">
          <stop offset="0" stopColor={fold} />
          <stop offset="0.35" stopColor={linen} />
          <stop offset="0.7" stopColor={linen} />
          <stop offset="1" stopColor={fold} />
        </linearGradient>
        <pattern id="curtain-linen" width="7" height="10" patternUnits="userSpaceOnUse">
          <rect width="7" height="10" fill="url(#curtain-fold)" />
        </pattern>
      </defs>

      {windows.map(({ id, lamp, left, right, top, bottom, shape }) => {
        const half = (right - left) / 2;
        const panel = { y: top, width: half, height: bottom - top };
        return (
          <g key={id} clipPath={`url(#curtain-${id})`}>
            <clipPath id={`curtain-${id}`}>
              <polygon points={shape} />
            </clipPath>
            {[left, right].map((edge) => (
              <rect
                key={edge}
                {...panel}
                x={edge === left ? left : left + half}
                fill="url(#curtain-linen)"
                className="transition-[transform,filter] duration-75 ease-linear"
                style={{
                  transform: closed,
                  transformOrigin: `${edge}px 0px`,
                  // Odanın lambası kısıldıkça kumaş da kararır
                  filter: `brightness(${0.3 + house.lamps[lamp] * 0.0055})`,
                }}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
