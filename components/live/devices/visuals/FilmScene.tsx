"use client";

import { motion, useTransform } from "motion/react";
import { clock } from "./screenClock";

const filmLength = 240; // saniye

// Film: denizde yelkenli. Kamera kareyi yavaşça tarar; alttaki çizgi filmin neresinde olduğumuzu gösterir.
export function FilmScene() {
  const x = useTransform(clock, (time) => -9 + 9 * Math.sin(time * 0.06));
  const progress = useTransform(clock, (time) => 144 * ((0.3 + time / filmLength) % 1));

  return (
    <g>
      <motion.g style={{ x }}>
        <image href="/gorseller/film-karesi.webp" y="-5" width="178" height="100" preserveAspectRatio="xMidYMid slice" />
      </motion.g>
      <rect x="8" y="83.5" width="144" height="1" rx="0.5" fill="var(--on-dark)" opacity="0.4" />
      <motion.rect x="8" y="83.5" width={progress} height="1" rx="0.5" fill="var(--accent)" />
    </g>
  );
}
