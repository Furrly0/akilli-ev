"use client";

import { useEffect, useRef, useState } from "react";
import { useHouse } from "../HouseProvider";
import type { House } from "../state";
import type { Automation, AutomationKey } from "./types";

const lastStay = 1800; // son adımın cümlesi bu kadar ms okunur, sonra otomasyon biter

// Otomasyonu adım adım çalıştırır. Başlarken evin hâlini saklar, istenince geri yükler.
export function useAutomation() {
  const { house, change } = useHouse();
  const [running, setRunning] = useState<{ key: AutomationKey; step: number } | null>(null);
  const [done, setDone] = useState<AutomationKey | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const before = useRef<House | null>(null); // otomasyondan önceki ev

  // Gezinti kapanınca bekleyen adım kalmasın
  useEffect(() => () => clearTimeout(timer.current), []);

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

  // Olduğu yerde durur, evi değiştirmez
  function stop() {
    clearTimeout(timer.current);
    setRunning(null);
    setDone(null);
  }

  function start(automation: Automation) {
    stop();
    before.current = house;
    setRunning({ key: automation.key, step: 0 });
    runStep(automation, 0);
  }

  function undo() {
    stop();
    if (before.current) change(before.current);
  }

  return { running, done, start, undo, stop };
}

export type AutomationControl = ReturnType<typeof useAutomation>;
