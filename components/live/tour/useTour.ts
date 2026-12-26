"use client";

import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useEffectEvent, useState, type RefObject } from "react";
import { useHouse } from "../HouseProvider";
import { rooms } from "./rooms";
import { stopKeys, type Door, type StopKey } from "./types";

const firstStop: StopKey = "living";
const hashOf = (stop: StopKey) => `#oda-${stop}`;

// Odadan görünen kapılar ve şeritteki komşular: fotoğrafları önceden iner
function neighbours(stop: StopKey) {
  const place = stopKeys.indexOf(stop);
  const near = [stopKeys[place - 1], stopKeys[place + 1], ...rooms[stop].doors.map((door) => door.to)];
  return near.filter((key) => key !== undefined);
}

// Gezinti: hangi odadayız, hangi odadan çıkıyoruz. visited: girilen odalar. onLeave her çıkışta bir kez çalışır.
export function useTour(visited: RefObject<Set<StopKey>>, onLeave: () => void) {
  const { house, setLamp } = useHouse();
  const still = useReducedMotion() ?? false;
  const [at, setAt] = useState<StopKey>(firstStop);
  const [trip, setTrip] = useState<{ from: StopKey; x: number; y: number } | null>(null); // x, y: yaklaşılan kapı (%)
  const [moved, setMoved] = useState(false);
  const progress = useMotionValue(1); // geçişin neresindeyiz: 0 yeni başladı, 1 vardık

  function goTo(to: StopKey, door?: Door, remember = true) {
    if (to === at) return setTrip(null); // aynı odaya ikinci basış geçişi bitirir
    onLeave();
    if (remember) history.pushState(null, "", hashOf(to));
    progress.set(0);
    setTrip({ from: at, x: door?.x ?? 50, y: door?.y ?? 50 });
    setAt(to);
    setMoved(true);
  }

  // Geçiş: 0'dan 1'e yürür, süre dolunca ya da Esc'e basınca biter
  useEffect(() => {
    if (!trip) {
      progress.set(1);
      return;
    }
    const time = still ? 200 : 900;
    const move = animate(progress, [0, 1], { duration: time / 1000, ease: "easeInOut" });
    const timer = setTimeout(() => setTrip(null), time);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setTrip(null);
    window.addEventListener("keydown", onKey);
    return () => {
      move.stop();
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [trip, still, progress]);

  // Ev sizi karşılar: odaya ilk girişte sönük lamba yanar; ev "dışarıda" ise dokunulmaz
  const welcome = useEffectEvent(() => {
    if (visited.current.has(at)) return;
    visited.current.add(at);
    const { lamp } = rooms[at];
    if (lamp && house.guard === "home" && house.lamps[lamp] === 0) setLamp(lamp, 80);
  });

  // Varıştan biraz sonra: ışık karşılar, komşu odaların fotoğrafları sessizce iner
  useEffect(() => {
    if (trip) return;
    const timer = setTimeout(() => {
      welcome();
      for (const stop of neighbours(at)) {
        const { dark, lit } = rooms[stop];
        if (dark) new Image().src = dark;
        new Image().src = lit;
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [at, trip]);

  // Tarayıcının geri tuşu: adresteki odaya döner; başka bir bağlantıya (#...) karışmaz
  const onBack = useEffectEvent(() => {
    const stop = location.hash ? stopKeys.find((key) => hashOf(key) === location.hash) : firstStop;
    if (stop && stop !== at) goTo(stop, undefined, false);
  });

  useEffect(() => {
    const listen = () => onBack();
    window.addEventListener("popstate", listen);
    return () => {
      window.removeEventListener("popstate", listen);
      // Gezintiden çıkınca adres temizlenir
      if (location.hash.startsWith("#oda-")) history.replaceState(null, "", location.pathname + location.search);
    };
  }, []);

  return { at, trip, moved, progress, still, goTo, skip: () => setTrip(null) };
}

export type Tour = ReturnType<typeof useTour>;
