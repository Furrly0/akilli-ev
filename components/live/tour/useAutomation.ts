"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useHouse } from "../HouseProvider";
import type { House } from "../state";
import type { Automation, AutomationKey } from "./types";

const lastStay = 1800; // son adımın cümlesi bu kadar ms okunur, sonra otomasyon biter

// Otomasyonu adım adım çalıştırır. Başlarken evin hâlini saklar; geri alınca ya da yarıda kalınca ona döner.
export function useAutomation() {
  const { house, change } = useHouse();
  const [running, setRunning] = useState<{ key: AutomationKey; step: number } | null>(null);
  const [done, setDone] = useState<AutomationKey | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const before = useRef<House | null>(null); // otomasyondan önceki ev

  // Gezinti kapanınca da oda değişmiş gibi toparlanır
  const close = useEffectEvent(() => leave());
  useEffect(() => () => close(), []);

  // Sıradaki adımı bekler, çalıştırır, sonra bir sonrakine geçer
  function runStep(automation: Automation, index: number) {
    const { key, steps } = automation;
    const step = steps.at(index);
    timer.current = setTimeout(() => {
      if (!step) {
        setRunning(null);
        setDone(key);
        return;
      }
      setRunning({ key, step: index });
      if (step.change) change(step.change);
      runStep(automation, index + 1);
    }, step ? step.wait : lastStay);
  }

  // Saklanan eve döner. Perde bir anda sıçramaz, eski yerine yürür.
  function restore(saved: House) {
    change((now) => ({ ...saved, curtain: now.curtain }));
  }

  function clear() {
    clearTimeout(timer.current);
    setRunning(null);
    setDone(null);
    before.current = null;
  }

  // Önceki gösteri geri alınmadıysa yenisi de onun başladığı evden başlar
  function start(automation: Automation) {
    const saved = before.current ?? house;
    clear();
    before.current = saved;
    restore(saved);
    setRunning({ key: automation.key, step: 0 });
    runStep(automation, 0);
  }

  function undo() {
    if (before.current) restore(before.current);
    clear();
  }

  // Odadan çıkılınca: yarıda kalan gösteri geri alınır. Bitenin sonucu kalır ama kaçak, kesinti, zil ve nöbet eskisine döner.
  function leave() {
    const saved = before.current;
    if (saved && running) restore(saved);
    else if (saved) {
      const { leak, grid, bell, guard, lens, alarm } = saved;
      change({ leak, grid, bell, guard, lens, alarm });
    }
    clear();
  }

  return { running, done, start, undo, leave };
}

export type AutomationControl = ReturnType<typeof useAutomation>;
