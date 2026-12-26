"use client";

import { useReducedMotion } from "motion/react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { scenes, startHouse, type House, type LampKey, type SceneKey } from "./state";

type HouseControl = {
  house: House;
  wave: boolean; // sahne çalışırken ışıklar sırayla değişir
  change: (part: Change) => void;
  setLamp: (key: LampKey, level: number) => void;
  playScene: (key: SceneKey) => void;
};

// Evde ne değişecek: hazır değerler ya da evin son hâline bakan bir fonksiyon
export type Change = Partial<House> | ((house: House) => Partial<House>);

const HouseContext = createContext<HouseControl | null>(null);

// Alarm kuralı tek yerde: evde kimse yokken açık kalan ya da yeni açılan pencere alarm çalar.
// Yalnız değişim anında bakar; bu yüzden susturulan alarm yeniden çalmaz.
function withAlarm(before: House, after: House): House {
  if (after.guard === "home") return { ...after, alarm: null };
  const windowOpened = after.window && (!before.window || before.guard === "home");
  return windowOpened ? { ...after, alarm: "window" } : after;
}

// Eşyalar birbirini etkiler: su kaçağı varken su akmaz, yoldaki araba şarj olmaz
function withRules(before: House, after: House): House {
  const safe = withAlarm(before, after);
  if (safe.leak) return { ...safe, shower: false, washer: false };
  if (safe.carOut === safe.myCar) return { ...safe, car: false };
  return safe;
}

export function HouseProvider({ children }: { children: ReactNode }) {
  const [house, setHouse] = useState(startHouse);
  const [wave, setWave] = useState(false);

  const reducedMotion = useReducedMotion();

  // Perde hedefe adım adım yürür; bu yüzden "Kapanıyor · %50" gibi ara durumlar görünür
  const { curtain, curtainGoal } = house;
  useEffect(() => {
    if (curtain === curtainGoal) return;
    const step = Math.min(2, Math.abs(curtainGoal - curtain));
    const next = reducedMotion ? curtainGoal : curtain + Math.sign(curtainGoal - curtain) * step;
    const timer = setTimeout(() => setHouse((now) => ({ ...now, curtain: next })), 50);
    return () => clearTimeout(timer);
  }, [curtain, curtainGoal, reducedMotion]);

  function change(part: Change) {
    setWave(false);
    setHouse((now) => withRules(now, { ...now, ...(typeof part === "function" ? part(now) : part) }));
  }

  function setLamp(key: LampKey, level: number) {
    setWave(false);
    setHouse((now) => ({ ...now, lamp: key, lamps: { ...now.lamps, [key]: level } }));
  }

  function playScene(key: SceneKey) {
    setWave(true);
    setHouse((now) => withRules(now, { ...now, ...scenes[key] }));
  }

  return <HouseContext value={{ house, wave, change, setLamp, playScene }}>{children}</HouseContext>;
}

// Evi okuyan ya da değiştiren her parça bunu kullanır
export function useHouse() {
  const control = useContext(HouseContext);
  if (!control) throw new Error("useHouse yalnız HouseProvider içinde çalışır");
  return control;
}
