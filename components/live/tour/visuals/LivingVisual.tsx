"use client";

import { AnimatePresence, motion, useReducedMotion, useTransform } from "motion/react";
import { clock, mix } from "../../devices/visuals/screenClock";
import { TvScreen } from "../../devices/visuals/TvScreen";
import { useHouse } from "../../HouseProvider";
import { Heat } from "./Heat";

// Ekranın odaya verdiği renk: film sıcak, oyun serin
const glowColors = { film: mix("accent", "error", 65), game: mix("secondary", "primary", 70) };

// Işığın sınırı: ekrandan uzaklaştıkça söner; perdeye ve merdiven boşluğuna geçmez
const glowMask =
  "radial-gradient(ellipse 26% 40% at 69.5% 62%, black 0%, rgb(0 0 0 / 0.72) 42%, transparent 100%), " +
  "linear-gradient(90deg, transparent 53%, black 60%, black 79%, transparent 81.6%)";

// Televizyonun ışığı: salonun aydınlık fotoğrafı, yalnız ekranın çevresinde görünür.
// Bu yüzden duvar, dolap ve halı gerçekten aydınlanır.
function TvGlow({ channel, lamp }: { channel: "film" | "game"; lamp: number }) {
  const still = useReducedMotion();
  // Işık yavaşça azalıp çoğalır; hızlı yanıp sönmez
  const breath = useTransform(clock, (time) => 0.84 + 0.11 * Math.sin(time * 0.7) + 0.05 * Math.sin(time * 1.9));
  const color = glowColors[channel];

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: still ? 0 : 0.9, delay: still ? 0 : channel === "game" ? 1.1 : 0.4 } }}
      exit={{ opacity: 0, transition: { duration: still ? 0 : 0.35 } }}
    >
      <motion.div
        className="absolute inset-0 will-change-[opacity]"
        style={{ opacity: breath, maskImage: glowMask, maskComposite: "intersect" }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: "url(/gorseller/oda/living-acik.avif) 0 0 / 100% 100%",
            filter: channel === "game" ? "saturate(35%)" : "saturate(85%)",
          }}
        />
        {/* Ekranın rengi: duvarda geniş, dolabın önündeki parkede basık. Lamba yanınca az seçilir */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: 0.5 - lamp * 0.0035,
            background:
              `radial-gradient(ellipse 16% 24% at 69.5% 53.5%, ${color}, transparent), ` +
              `radial-gradient(ellipse 17% 9% at 69% 74%, ${color}, transparent)`,
          }}
        />
      </motion.div>
    </motion.div>
  );
}

const waves = [0, 1, 2];
// Bütün fotoğraf eksi hoparlörün kendisi: halkanın arka yarısı hoparlörün arkasından geçer
const behindSpeaker = "M0 0H1344V756H0Z M788 524Q798.5 516 809 524V547Q798.5 554 788 547Z";

// Müziğin sehpada büyüyen halkaları
function SpeakerRings() {
  const { house } = useHouse();
  const still = useReducedMotion();
  // Ses arttıkça halka büyür; kapı çalınca müzik kısılır, halka da küçülür
  const size = (0.55 + house.volume * 0.006) * (house.bell ? 0.4 : 1);

  return (
    <g clipPath="url(#tour-behind-speaker)">
      <clipPath id="tour-behind-speaker">
        <path d={behindSpeaker} clipRule="evenodd" />
      </clipPath>
      <AnimatePresence>
        {house.music && house.volume > 0 && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <g
              className="transition-transform duration-500 ease-out"
              style={{ transform: `translate(798.5px, 547px) scale(${size})` }}
            >
              {waves.map((wave) => (
                <motion.g
                  key={wave}
                  className={`fill-none ${house.lamps.living < 30 ? "stroke-accent" : "stroke-surface"}`}
                  initial={{ scale: 0.2, opacity: 0 }}
                  animate={
                    still
                      ? { scale: 0.4 + wave * 0.3, opacity: 0.6 - wave * 0.15 }
                      : { scale: [0.2, 0.45, 1], opacity: [0, 0.8, 0] }
                  }
                  transition={
                    still
                      ? { duration: 0 }
                      : { duration: 3.6, times: [0, 0.3, 1], delay: wave * 1.2, repeat: Infinity, ease: "linear" }
                  }
                >
                  {/* Geniş soluk halka, ince halkanın kenarını yumuşatır */}
                  <ellipse rx="78" ry="19" strokeWidth="6" opacity="0.16" />
                  <ellipse rx="78" ry="19" strokeWidth="1.4" opacity="0.7" />
                </motion.g>
              ))}
            </g>
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}

export function LivingVisual() {
  const { house } = useHouse();

  return (
    <>
      <AnimatePresence initial={false}>
        {house.tv !== "off" && <TvGlow key={house.tv} channel={house.tv} lamp={house.lamps.living} />}
      </AnimatePresence>
      <svg viewBox="0 0 1344 756" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        {/* Cam önündeki yer ızgarası; pencere açılınca ısıtma durur */}
        <g transform="matrix(1 -0.28 0 1 160 662)">
          <Heat x={0} y={0} width={236} height={14} flat on={house.heat > 17 && !house.window} level={(house.heat - 17) / 9} />
        </g>
        <SpeakerRings />
        {/* Ekran 160x90 çizilir, fotoğraftaki televizyonun açısına oturur; taşan kenarı kırpılır */}
        <clipPath id="tour-tv">
          <path d="M862.7 364L1005.7 362.3V448.5L862.7 441.5Z" />
        </clipPath>
        <g clipPath="url(#tour-tv)">
          <g transform="matrix(0.906 0.0178 0 0.986 861.7 358.4)">
            <TvScreen tv={house.tv} bell={house.bell} />
          </g>
        </g>
      </svg>
    </>
  );
}
