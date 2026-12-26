"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useHouse } from "../../HouseProvider";
import { Blind } from "./Blind";
import { Heat } from "./Heat";
import { LampGlow } from "./LampGlow";

const litPhoto = "/gorseller/oda/study-acik.avif";
const deskMask =
  "radial-gradient(ellipse 9% 15% at 28.3% 60%, black 0%, rgb(0 0 0 / 0.65) 45%, transparent 100%)";
const screenMask =
  "radial-gradient(ellipse 13% 22% at 23% 62%, black 0%, rgb(0 0 0 / 0.5) 45%, transparent 100%)";

// Storun görünebildiği yer: kapının önündeki koltuğun sırtı dışarıda kalır
const blindArea =
  "M485 224H679V561H501L501.4 554L504.6 544.5L510 537L513.3 525L517.6 505.5L522 482.8L526 462.2L525.7 458L520.9 455.2" +
  "L516.5 456.8L512.2 460.6L505.7 462.8L499.2 467.7L494.4 474L489.5 483.9L485 491Z";

// Ekranın fotoğraftaki dört köşesi: sol üst, sağ üst, sağ alt, sol alt
const corners = [[246.6, 377.6], [326.6, 378.6], [332.6, 455.8], [252.6, 472.2]];
// Ekrandaki yeri (0-1) fotoğraftaki noktaya çevirir: yazılar da ekranla birlikte eğilir
function point(u: number, v: number) {
  const [a, b, c, d] = corners;
  const at = (k: number) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v;
  return `${at(0).toFixed(1)} ${at(1).toFixed(1)}`;
}
const box = (left: number, top: number, right: number, bottom: number) =>
  `M${point(left, top)}L${point(right, top)}L${point(right, bottom)}L${point(left, bottom)}Z`;

// Günün saatlerine göre tüketim çubukları (1 = tam boy)
const bars = [0.35, 0.5, 0.42, 0.6, 0.78, 1, 0.66];

// Monitör: ekran açılır, sonra çubuklar soldan sağa sırayla belirir
function Screen() {
  const still = useReducedMotion();
  const appear = (delay: number) => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: still ? 0 : 0.35, delay: still ? 0 : delay },
  });
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.4 }}>
      <path d={box(0, 0, 1, 1)} className="fill-bg" />
      <path d={box(0, 0, 0.16, 1)} className="fill-primary" />
      {[0.1, 0.22, 0.34].map((top) => (
        <path key={top} d={box(0.05, top, 0.11, top + 0.05)} className="fill-on-primary" opacity="0.8" />
      ))}
      <motion.g {...appear(0.4)}>
        <path d={box(0.24, 0.1, 0.62, 0.15)} className="fill-dark" />
        <path d={box(0.24, 0.2, 0.48, 0.235)} className="fill-muted" />
        <path d={box(0.24, 0.84, 0.93, 0.85)} className="fill-muted" />
      </motion.g>
      {bars.map((height, index) => (
        <motion.path
          key={index}
          d={box(0.26 + index * 0.097, 0.82 - height * 0.48, 0.32 + index * 0.097, 0.82)}
          className={height === 1 ? "fill-accent" : "fill-primary"}
          {...appear(0.6 + index * 0.12)}
        />
      ))}
    </motion.g>
  );
}

export function StudyVisual() {
  const { house } = useHouse();
  const { study, desk } = house.lamps;

  return (
    <>
      <svg viewBox="0 0 1344 756" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <Blind
          room="study"
          x={485}
          width={194}
          bottom={273}
          height={336}
          down={284}
          area={blindArea}
          closed={house.studyBlind}
          lamp={study}
        />
      </svg>
      {/* Ekranın masaya ve duvara vuran serin ışığı */}
      <LampGlow photo={litPhoto} mask={screenMask} level={house.monitor ? 0.45 * (1 - study / 100) : 0} filter="saturate(35%)" />
      <LampGlow photo={litPhoto} mask={deskMask} level={desk / 100} />
      <svg viewBox="0 0 1344 756" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <Heat x={772} y={263} width={86} height={271} on={house.heat > 17} level={(house.heat - 17) / 9} />
        <AnimatePresence>{house.monitor && <Screen />}</AnimatePresence>
      </svg>
    </>
  );
}
