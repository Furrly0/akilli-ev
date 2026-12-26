"use client";

import { AnimatePresence, motion, useReducedMotion, useTransform } from "motion/react";
import { useId } from "react";
import { useHouse } from "../../HouseProvider";
import { clock, mix } from "./screenClock";
import { TvScreen } from "./TvScreen";

// Ekranın odaya verdiği renk: film sıcak, oyun serin
const glowColors = { film: mix("accent", "error", 65), game: mix("secondary", "primary", 70) };

// Televizyonun ışığı: odanın aydınlık fotoğrafı, yalnız ekranın çevresinde görünür.
// Bu yüzden duvar, dolap ve zemin gerçekten aydınlanır.
function TvGlow({ channel, daylight }: { channel: "film" | "game"; daylight: number }) {
  const id = useId();
  const still = useReducedMotion();
  // Işık birkaç saniyede bir yavaşça azalıp çoğalır; hızlı yanıp sönmez
  const breath = useTransform(clock, (time) => 0.88 + 0.12 * Math.sin(time * 0.7));
  const delay = channel === "game" ? 1.1 : 0.4;

  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 - daylight * 0.85, transition: { duration: still ? 0 : 0.9, delay: still ? 0 : delay } }}
      exit={{ opacity: 0, transition: { duration: still ? 0 : 0.35 } }}
    >
      <defs>
        <radialGradient id={`${id}fade`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(530 415) scale(125 98)">
          <stop offset="0" stopColor="white" />
          <stop offset="0.45" stopColor="white" stopOpacity="0.6" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}color`}>
          <stop offset="0" stopColor={glowColors[channel]} stopOpacity="0.5" />
          <stop offset="1" stopColor={glowColors[channel]} stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}mask`} maskUnits="userSpaceOnUse" x="380" y="300" width="300" height="230">
          <rect x="380" y="300" width="300" height="230" fill={`url(#${id}fade)`} />
        </mask>
        <clipPath id={`${id}room`}>
          <path d="M380 361L584 376V520H380z" />
        </clipPath>
      </defs>
      <motion.g style={{ opacity: breath }}>
        <image
          href="/gorseller/isik-living.avif"
          width="1074"
          height="756"
          mask={`url(#${id}mask)`}
          style={{ filter: channel === "game" ? "saturate(35%)" : "saturate(85%)" }}
        />
        <g clipPath={`url(#${id}room)`}>
          <ellipse cx="533" cy="402" rx="72" ry="50" fill={`url(#${id}color)`} />
          <ellipse cx="525" cy="466" rx="85" ry="24" fill={`url(#${id}color)`} opacity="0.6" />
        </g>
      </motion.g>
    </motion.g>
  );
}

// Konsol uyanınca ışığı yanar, dolabın üstünden televizyona kısa bir sinyal gider
function ConsoleSignal() {
  const still = useReducedMotion();
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { delay: still ? 0 : 0.5 } }}>
      <path d="M487.8 411V425" stroke="var(--secondary)" strokeWidth="4" strokeLinecap="round" opacity="0.3" />
      <path d="M487.8 411V425" stroke="var(--on-dark)" strokeWidth="1" strokeLinecap="round" />
      {!still && (
        <motion.path
          d="M490 428L526 432Q533 432.5 533 426V420"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.4"
          initial={{ pathLength: 0.25, pathOffset: -0.25, opacity: 1 }}
          animate={{ pathOffset: 1, opacity: 0 }}
          transition={{ pathOffset: { delay: 0.25, duration: 0.6, ease: "easeInOut" }, opacity: { delay: 0.8, duration: 0.1 } }}
        />
      )}
    </motion.g>
  );
}

export function Television({ daylight }: { daylight: number }) {
  const { house } = useHouse();
  return (
    <g>
      <AnimatePresence initial={false}>
        {house.tv !== "off" && <TvGlow key={house.tv} channel={house.tv} daylight={daylight} />}
        {house.tv === "game" && <ConsoleSignal key="console" />}
      </AnimatePresence>
      {/* 160x90'lık ekranı fotoğraftaki televizyonun açısına oturtur */}
      <g transform="matrix(0.366 0.029 -0.004 0.408 503.7 381)">
        <TvScreen tv={house.tv} bell={house.bell} />
      </g>
    </g>
  );
}
