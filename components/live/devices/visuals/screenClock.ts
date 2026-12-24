import { frameData, motionValue, useAnimationFrame } from "motion/react";

// Ekranın saati (saniye). Evdeki televizyon ve tabletteki önizleme aynı saati okur,
// bu yüzden ikisinde hep aynı kare görünür. Saat durunca film de oyun da olduğu yerde kalır.
export const clock = motionValue(0);
let lastFrame = 0;

export function useScreenClock(playing: boolean) {
  useAnimationFrame(() => {
    const now = frameData.timestamp;
    if (!playing || now === lastFrame) return; // bu karede saati başka bir ekran ilerletti
    clock.set(clock.get() + Math.min(now - lastFrame, 50) / 1000);
    lastFrame = now;
  });
}

// Sitenin iki rengini karıştırır: mix("accent", "dark", 30) yüzde 30 amber demek
export function mix(first: string, second: string, percent: number) {
  return `color-mix(in oklab, var(--${first}) ${percent}%, var(--${second}))`;
}
