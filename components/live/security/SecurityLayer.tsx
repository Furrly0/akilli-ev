"use client";

import { AppWindow, Camera, Lock, LockOpen, PersonStanding, Radar } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { useHouse } from "../HouseProvider";
import { Spot } from "../Spot";
import type { HouseTexts } from "../texts";
import { UnlockConfirm } from "./UnlockConfirm";
import { useLocking } from "./useLocking";

// Noktaların ve çizgilerin 1074x756'lık ev fotoğrafındaki yerleri
const places = {
  door: { x: 1000, y: 455 },
  camera: { x: 975, y: 170 },
  window: { x: 335, y: 398 },
  motion: { x: 520, y: 470 },
};
const doorShape = "M1004 384 L1030 375 L1026 512 L996 540 Z";
const windowShape = "M318 357 L422 365 L422 412 L372 421 L318 431 Z";
const houseShape =
  "M198 160 L342 122 L950 58 L1063 160 L1042 505 L1030 550 L960 672 L912 640 L212 490 L210 292 L335 290 L335 178 Z";

const percent = ({ x, y }: { x: number; y: number }) => ({ left: `${(x / 1074) * 100}%`, top: `${(y / 756) * 100}%` });

export function SecurityLayer({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const locking = useLocking(house.locked);
  const reducedMotion = useReducedMotion();
  const [asking, setAsking] = useState(false);
  const [walking, setWalking] = useState(false); // salondan biri geçiyor mu
  const away = house.guard === "away";
  const onDuty = { door: true, window: true, camera: away, motion: away };

  function pressDoor() {
    if (locking) return;
    if (house.locked) setAsking(true);
    else change({ locked: true });
  }

  function pressMotion() {
    setWalking(true);
    if (away) change({ alarm: "motion" });
  }

  // Evdeyken olaylar alarm çalmaz, yalnız bilgi verir
  const quietNote = away ? "" : walking ? t.security.quietMotion : house.window ? t.security.quietWindow : "";

  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 1074 756" className="pointer-events-none absolute inset-0 size-full">
        {/* Kapı kilitlenirken 900 ms'de aydınlanır */}
        <path
          d={doorShape}
          className={`fill-accent transition-opacity ${house.locked ? "opacity-50 duration-900" : "opacity-0 duration-300"}`}
        />
        {/* Pencerenin kanadı sol kenarından döner */}
        <path
          d="M368 362 L420 366 L420 411 L368 420 Z"
          className="fill-secondary/40 stroke-on-dark stroke-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transformOrigin: "368px 391px",
            transform: house.window ? "scaleX(0.3) skewY(14deg)" : "none",
          }}
        />
        {/* Nöbet çizgileri: kapı ve pencere hep, evin çevresi yalnız dışarıdayken */}
        <path d={doorShape} className="fill-none stroke-accent stroke-3" />
        <path d={windowShape} className="fill-none stroke-accent stroke-3" />
        <path
          d={houseShape}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={away ? 0 : 1}
          strokeLinejoin="round"
          className={`fill-none stroke-accent stroke-4 transition-[stroke-dashoffset,opacity] duration-900 ease-out ${
            away ? "opacity-100" : "opacity-0"
          }`}
        />
      </svg>

      {/* Hareket sensörünün gördüğü kişi salondan geçer */}
      {walking && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          initial={{ x: "0%", opacity: 0 }}
          animate={{ x: reducedMotion ? "0%" : "-18%", opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.8, ease: "linear" }}
          onAnimationComplete={() => setWalking(false)}
        >
          <PersonStanding className="absolute size-[11%] -translate-1/2 text-on-dark" style={percent({ x: 600, y: 440 })} />
        </motion.div>
      )}

      {/* Alarm: olayın yerinde yavaşça genişleyen halka (1,6 saniyede bir) */}
      {house.alarm && (
        <span aria-hidden="true" className="pointer-events-none absolute" style={percent(places[house.alarm])}>
          <span className="absolute size-14 -translate-1/2 rounded-full border-4 border-error" />
          <motion.span
            key={house.alarm}
            className="absolute -top-7 -left-7 size-14 rounded-full border-4 border-error bg-error/40"
            animate={reducedMotion ? { scale: 1.4, opacity: 0.6 } : { scale: [1, 2.6], opacity: [0.9, 0] }}
            transition={reducedMotion ? { duration: 0 } : { duration: 1.6, ease: "easeOut", repeat: Infinity }}
          />
        </span>
      )}

      {/* Nöbetteki sensörün çevresinde amber halka durur */}
      {(["door", "window", "camera", "motion"] as const).map((key) => (
        <span
          key={key}
          aria-hidden="true"
          style={percent(places[key])}
          className={`pointer-events-none absolute size-11 -translate-1/2 rounded-full border-3 border-accent transition duration-300 ${
            onDuty[key] ? "" : "scale-75 opacity-0"
          }`}
        />
      ))}

      <Spot
        {...places.camera}
        icon={Camera}
        label={t.security.spots.camera}
        on={house.camera}
        onPress={() => change({ camera: !house.camera })}
      />
      <Spot
        {...places.window}
        icon={AppWindow}
        label={t.security.spots.window}
        on={house.window}
        onPress={() => change({ window: !house.window })}
      />
      <Spot
        {...places.motion}
        icon={Radar}
        label={t.security.spots.motion}
        on={walking || house.alarm === "motion"}
        onPress={pressMotion}
      />
      <Spot
        {...places.door}
        icon={house.locked ? Lock : LockOpen}
        label={t.security.spots.door}
        on={house.locked && !locking}
        onPress={pressDoor}
      />

      <p role="status" className="pointer-events-none absolute bottom-2 left-2 max-w-[70%] text-sm font-semibold">
        {quietNote && !asking && <span className="block rounded-button bg-surface px-3 py-1.5 text-text">{quietNote}</span>}
      </p>
      {asking && (
        <div className="absolute right-2 bottom-2 w-64">
          <UnlockConfirm t={t} onClose={() => setAsking(false)} />
        </div>
      )}
    </>
  );
}
