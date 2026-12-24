import { animate, motionValue } from "motion/react";

// Uçurtma oyununun kuralı: alçaktaki fenerler kendiliğinden toplanır,
// yüksektekine yetişmek için ziyaretçi dokunup uçurtmayı yükseltir.
export const kiteX = 50;
export const speed = 24; // saniyede kayılan yol
export const gap = 68; // iki fener arası
export const isHigh = (lantern: number) => lantern % 3 === 2;

export const lift = motionValue(0); // 0 alçak, 1 yüksek
export const score = motionValue(0);
export const missed = motionValue(-1); // kaçan fener ekrandan çıkana kadar görünür
let passed = 0; // uçurtmanın geçtiği son fener

export function raiseKite() {
  animate(lift, [lift.get(), 1, 1, 0], { duration: 1.5, times: [0, 0.25, 0.6, 1], ease: "easeInOut" });
}

// Saat ilerledikçe çağrılır: yeni bir feneri geçtiysek yakaladık mı diye bakar
export function checkLantern(time: number) {
  const lantern = Math.floor((time * speed) / gap);
  if (lantern <= passed) return;
  passed = lantern;
  if (isHigh(lantern) && lift.get() < 0.5) missed.set(lantern);
  else score.set(score.get() + 1);
}
