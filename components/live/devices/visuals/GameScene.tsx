"use client";

import { motion, useMotionValueEvent, useTransform } from "motion/react";
import { useId, type ReactNode } from "react";
import { checkLantern, gap, isHigh, kiteX, lift, missed, score, speed } from "./kiteGame";
import { clock, mix } from "./screenClock";

// Bir ekran boyu tepe; başı ile sonu aynı yükseklikte, bu yüzden yan yana eklenince iz kalmaz
const wave = "c20 -16 34 -16 52 -4s32 14 52 -2s36 22 56 6";

// Kayan tepeler: aynı çizim iki kez yan yana, bir ekran boyu kayınca başa döner
function Hills({ y, pace, color, children }: { y: number; pace: number; color: string; children?: ReactNode }) {
  const x = useTransform(clock, (time) => -((time * pace) % 160));
  return (
    <motion.g style={{ x }} fill={color}>
      <path d={`M0 ${y}${wave}${wave}V90H0z`} />
      {children}
      <g transform="translate(160 0)">{children}</g>
    </motion.g>
  );
}

function Lantern({ slot }: { slot: number }) {
  const number = (time: number) => Math.floor((time * speed) / gap) + slot;
  const x = useTransform(clock, (time) => kiteX + number(time) * gap - time * speed);
  const y = useTransform(clock, (time) => (isHigh(number(time)) ? 20 : 46));
  // slot 0 az önce geçilen fenerdir: toplandıysa kaybolur
  const opacity = useTransform(clock, (time) => (slot > 0 || missed.get() === number(time) ? 1 : 0));
  return (
    <motion.g style={{ x, y, opacity }}>
      <circle r="7" fill="var(--accent)" opacity="0.25" />
      <path d="M-2.6 -3h5.2l.8 6h-6.8z" fill="var(--accent)" />
      <path d="M-1.3 -1.5h2.6l.4 3.5h-3.4z" fill="var(--on-dark)" />
      <path d="M-2 -4h4M-2.8 3.5h5.6" stroke="var(--dark)" strokeWidth="0.9" />
    </motion.g>
  );
}

function Kite() {
  const y = useTransform(() => 46 + 2.5 * Math.sin(clock.get() * 1.4) - 26 * lift.get());
  const rotate = useTransform(() => 24 + 5 * Math.sin(clock.get() * 1.1) - 16 * lift.get());
  const string = useTransform(y, (top) => `M${kiteX} ${top}Q${kiteX - 6} 78 16 92`);
  const tail = useTransform(clock, (time) => {
    const swing = 2.5 * Math.sin(time * 2.2);
    return `M0 9q${-4 + swing} 4 -1 8t-2 8`;
  });
  return (
    <g>
      <motion.path d={string} fill="none" stroke="var(--on-dark)" strokeWidth="0.35" opacity="0.7" />
      <motion.g style={{ x: kiteX, y, rotate, transformBox: "view-box", transformOrigin: "0px 0px" }}>
        <motion.path d={tail} fill="none" stroke="var(--accent)" strokeWidth="1" strokeLinecap="round" />
        <path d="M0 -10L7 -2L0 9z" fill={mix("error", "accent", 75)} />
        <path d="M0 -10L-7 -2L0 9z" fill={mix("accent", "error", 65)} />
        <path d="M0 -10V9M-7 -2H7" stroke="var(--on-dark)" strokeWidth="0.4" />
      </motion.g>
    </g>
  );
}

// Oyun: tepelerin üstünde uçan uçurtma fener topluyor. Bize özgü, hiçbir gerçek oyundan alınmadı.
export function GameScene() {
  const id = useId();
  useMotionValueEvent(clock, "change", checkLantern);

  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix("primary", "dark", 60)} />
          <stop offset="0.5" stopColor={mix("primary", "secondary", 45)} />
          <stop offset="0.85" stopColor={mix("accent", "secondary", 45)} />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill={`url(#${id}sky)`} />
      <circle cx="118" cy="30" r="17" fill="var(--on-dark)" opacity="0.14" />
      <circle cx="118" cy="30" r="10" fill="var(--on-dark)" opacity="0.9" />

      <Hills y={58} pace={3} color={mix("primary", "secondary", 48)} />
      <Hills y={68} pace={9} color={mix("primary", "secondary", 85)}>
        <path d="M30 62q-3 -9 0 -17q3 8 0 17zM36 62q-2.5 -7 0 -13q2.5 6 0 13zM112 68q-3 -9 0 -18q3 9 0 18z" />
      </Hills>
      <Hills y={82} pace={speed} color="var(--dark)">
        {/* Penceresinde ışık yanan küçük ev */}
        <path d="M74 80v-9l7 -5l7 5v9z" fill="var(--on-dark)" />
        <path d="M72.5 71.5l8.5 -6.5l8.5 6.5z" fill={mix("error", "dark", 55)} />
        <path d="M79 73.5h4v4h-4z" fill="var(--accent)" />
        <path d="M66 82q-3.5 -10 0 -19q3.5 9 0 19zM134 90q-4 -11 0 -21q4 10 0 21z" />
      </Hills>

      {[0, 1, 2].map((slot) => (
        <Lantern key={slot} slot={slot} />
      ))}
      <Kite />

      {/* Puan: toplanan fener */}
      <rect x="8" y="7" width="27" height="11" rx="5.5" fill="var(--dark)" opacity="0.7" />
      <circle cx="14.5" cy="12.5" r="2.2" fill="var(--accent)" />
      <motion.text x="20" y="15" fontSize="7" fontWeight="700" fill="var(--on-dark)">
        {score}
      </motion.text>
    </g>
  );
}
