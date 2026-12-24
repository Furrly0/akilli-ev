"use client";

import { useMotionValueEvent, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/Button";
import { useHouse } from "../../HouseProvider";
import { Slider } from "../../Slider";
import type { HouseTexts } from "../../texts";
import { heatOven, ovenGoal, ovenTemp, roomTemp } from "../visuals/OvenGlow";

export function OvenPanel({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const instant = useReducedMotion() ?? false;
  const [goal, setGoal] = useState(ovenGoal.get());
  const [temp, setTemp] = useState(() => Math.round(ovenTemp.get()));
  useMotionValueEvent(ovenTemp, "change", (value) => setTemp(Math.round(value)));

  // Fırın açıkken derece değişirse yeni dereceye doğru gider
  function pickGoal(value: number) {
    setGoal(value);
    ovenGoal.set(value);
    if (house.oven) heatOven(true, instant);
  }

  const text = t.appliances;
  const ready = house.oven && temp === goal;
  const cold = !house.oven && temp === roomTemp;
  const cooling = !house.oven || temp > goal;
  const status = ready ? text.ovenReady : cold ? text.ovenOff : cooling ? text.cooling : text.heating;

  return (
    <div className="text-center">
      <p className="flex items-baseline justify-center gap-2 py-2">
        <span aria-live="polite" className="font-semibold">
          {status}
        </span>
        {!cold && <span className="font-heading text-4xl font-semibold tabular-nums">{temp}°</span>}
      </p>
      <div className="rounded-button bg-surface p-1 text-left">
        <Slider label={text.degree} min={150} max={250} step={10} value={goal} valueText={`${goal}°`} onChange={pickGoal} />
      </div>
      <p className="my-3 text-sm text-muted">{text.ovenNote}</p>
      <Button variant={house.oven ? "secondary" : "primary"} onClick={() => change({ oven: !house.oven })}>
        {house.oven ? text.turnOff : text.turnOn}
      </Button>
    </div>
  );
}
