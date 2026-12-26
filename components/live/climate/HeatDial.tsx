"use client";

import { Minus, Plus } from "lucide-react";
import type { PointerEvent } from "react";
import type { HouseTexts } from "../texts";

const min = 16;
const max = 26; // cihaz ayarındaki ve gezintideki sürgüyle aynı
const step = 0.5;
const arc = "M20 120 A100 100 0 0 1 220 120"; // yarım halka: merkez 120,120, yarıçap 100
const roundButton =
  "grid size-12 place-items-center rounded-full bg-bg transition hover:bg-secondary active:scale-95 disabled:pointer-events-none disabled:opacity-40";

type Props = { t: HouseTexts; heat: number; onChange: (heat: number) => void };

export function HeatDial({ t, heat, onChange }: Props) {
  const part = (heat - min) / (max - min); // 0 en soğuk, 1 en sıcak
  const knob = { cx: 120 - 100 * Math.cos(part * Math.PI), cy: 120 - 100 * Math.sin(part * Math.PI) };
  const text = `${String(heat).replace(".", t.climate.decimal)}°`;

  const setHeat = (value: number) => onChange(Math.min(max, Math.max(min, Math.round(value / step) * step)));

  // Parmağın halkanın merkezine göre açısını dereceye çevirir
  function drag(event: PointerEvent<HTMLDivElement>) {
    if (event.buttons === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 240 - 120;
    const y = 120 - ((event.clientY - box.top) / box.height) * 136;
    const angle = Math.atan2(Math.max(y, 0), -x);
    setHeat(min + (angle / Math.PI) * (max - min));
  }

  return (
    <div>
      <div
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag(event);
        }}
        onPointerMove={drag}
        className="relative mx-auto max-w-60 cursor-grab touch-pan-y rounded-card select-none focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-primary active:cursor-grabbing"
      >
        <svg aria-hidden="true" viewBox="0 0 240 136" className="block w-full">
          <path d={arc} className="fill-none stroke-secondary" strokeWidth="18" strokeLinecap="round" />
          <path
            d={arc}
            pathLength="100"
            strokeDasharray={`${part * 100} 200`}
            className="fill-none stroke-accent"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle {...knob} r="13" strokeWidth="4" className="fill-dark stroke-surface" />
        </svg>
        <p aria-hidden="true" className="absolute inset-x-0 bottom-1 text-center font-heading text-5xl font-semibold tabular-nums">
          {text}
        </p>
        {/* Klavye ve ekran okuyucu tarayıcının kendi sürgüsünü kullanır */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={heat}
          aria-label={t.climate.target}
          aria-valuetext={text}
          onChange={(event) => setHeat(Number(event.target.value))}
          className="pointer-events-none absolute inset-0 size-full opacity-0"
        />
      </div>

      <div className="mx-auto flex max-w-72 items-center justify-between">
        <button type="button" aria-label={t.climate.cooler} disabled={heat <= min} onClick={() => setHeat(heat - step)} className={roundButton}>
          <Minus aria-hidden="true" className="size-5" />
        </button>
        <span className="text-sm text-muted">{t.climate.target}</span>
        <button type="button" aria-label={t.climate.warmer} disabled={heat >= max} onClick={() => setHeat(heat + step)} className={roundButton}>
          <Plus aria-hidden="true" className="size-5" />
        </button>
      </div>
    </div>
  );
}
