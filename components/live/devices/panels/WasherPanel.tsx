"use client";

import { Check } from "lucide-react";
import { motion, useMotionValueEvent } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/Button";
import { useHouse } from "../../HouseProvider";
import type { HouseTexts } from "../../texts";
import { rinseStart, spinStart, washProgress } from "../visuals/Washer";

const programMinutes = 60; // gösterimde 30 saniye sürer: 1 saniye = 2 dakika

export function WasherPanel({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  // Her karede değil, yalnız dakika değişince yeniden çizilir
  const [minute, setMinute] = useState(() => Math.floor(washProgress.get() * programMinutes));
  useMotionValueEvent(washProgress, "change", (value) => setMinute(Math.floor(value * programMinutes)));

  const text = t.appliances;
  const done = !house.washer && minute === programMinutes;
  const part = minute / programMinutes;
  const phase = part < rinseStart ? text.washing : part < spinStart ? text.rinsing : text.spinning;
  const status = done ? text.washDone : house.washer ? phase : text.washIdle;
  const left = text.minutes.replace("{n}", String(programMinutes - minute));

  return (
    <div className="text-center">
      <div
        role="progressbar"
        aria-label={text.washProgress}
        aria-valuenow={Math.round(part * 100)}
        aria-valuetext={done ? text.washDone : left}
        className="relative mx-auto grid size-44 place-items-center"
      >
        <svg aria-hidden="true" viewBox="0 0 160 160" className="absolute inset-0 -rotate-90 fill-none">
          <circle cx="80" cy="80" r="70" className="stroke-secondary" strokeWidth="12" />
          <motion.circle
            cx="80"
            cy="80"
            r="70"
            className={done ? "stroke-primary" : "stroke-accent"}
            strokeWidth="12"
            style={{ pathLength: washProgress }}
          />
        </svg>
        <div>
          {done ? (
            <Check aria-hidden="true" className="mx-auto size-14 text-primary" />
          ) : (
            <>
              <p className="font-heading text-4xl font-semibold tabular-nums">{left}</p>
              <p className="text-sm text-muted">{house.washer ? text.left : text.program}</p>
            </>
          )}
        </div>
      </div>
      <p aria-live="polite" className="mt-2 font-semibold">
        {status}
      </p>
      <p className="mb-3 text-sm text-muted">{text.washNote}</p>
      <Button variant={house.washer ? "secondary" : "primary"} onClick={() => change({ washer: !house.washer })}>
        {house.washer ? text.stop : text.start}
      </Button>
    </div>
  );
}
