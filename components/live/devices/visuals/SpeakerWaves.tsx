"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useHouse } from "../../HouseProvider";

const waves = [0, 1, 2];

// Kırpma şekli: bütün fotoğraf eksi hoparlörün kendisi. Halkanın arka yarısı hoparlörün arkasından geçer.
const behindSpeaker = "M0 0H1074V756H0Z M457.2 442H464.6V453.8H457.2Z";

export function SpeakerWaves({ daylight }: { daylight: number }) {
  const { house } = useHouse();
  const reducedMotion = useReducedMotion();
  // Ses arttıkça halka büyür; kapı çalınca müzik kısılır, halka da küçülür
  const size = (0.55 + house.volume * 0.007) * (house.bell ? 0.4 : 1);

  // Karanlık odada beyaz halka fazla parlar, amber daha yumuşak durur
  const dark = daylight < 0.5 && house.lamps.living < 30;

  return (
    <g clipPath="url(#behind-speaker)">
      <clipPath id="behind-speaker">
        <path d={behindSpeaker} clipRule="evenodd" />
      </clipPath>
      <AnimatePresence>
        {house.music && house.volume > 0 && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            {/* Hoparlörün sehpaya değdiği nokta */}
            <g
              className="transition-transform duration-500 ease-out"
              style={{ transform: `translate(461px, 453px) scale(${size})` }}
            >
              {waves.map((wave) => (
                <motion.ellipse
                  key={wave}
                  rx="46"
                  ry="16"
                  className={`fill-none ${dark ? "stroke-accent" : "stroke-surface"}`}
                  strokeWidth="1.1"
                  initial={{ scale: 0.15, opacity: 0 }}
                  animate={
                    reducedMotion
                      ? { scale: 0.4 + wave * 0.3, opacity: 0.6 - wave * 0.15 }
                      : { scale: [0.15, 0.4, 1], opacity: [0, 0.9, 0] }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 3.6, times: [0, 0.3, 1], delay: wave * 1.2, repeat: Infinity, ease: "linear" }
                  }
                />
              ))}
            </g>
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}
