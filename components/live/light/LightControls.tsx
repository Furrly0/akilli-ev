"use client";

import { Lightbulb, LightbulbOff, Power } from "lucide-react";
import { useHouse } from "../HouseProvider";
import { Slider } from "../Slider";
import { allOff } from "../state";
import type { HouseTexts } from "../texts";

// Tabletteki ışık ayarları: evde en son dokunulan lambayı yönetir
export function LightControls({ t }: { t: HouseTexts }) {
  const { house, change, setLamp } = useHouse();
  const level = house.lamps[house.lamp];
  const on = level > 0;
  const Icon = on ? Lightbulb : LightbulbOff;
  const colorName = house.cool < 34 ? t.light.warm : house.cool < 67 ? t.light.natural : t.light.cold;

  return (
    <div className="grid gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={t.light.lamps[house.lamp]}
        onClick={() => setLamp(house.lamp, on ? 0 : 80)}
        className={`flex min-h-20 items-center gap-4 rounded-card p-4 text-left transition-colors duration-300 ${
          on ? "bg-accent text-dark" : "bg-bg"
        }`}
      >
        <Icon aria-hidden="true" className="size-8 shrink-0" />
        <span>
          <span className="block font-semibold">{t.light.lamps[house.lamp]}</span>
          <span className="block text-sm">{on ? t.on : t.off}</span>
        </span>
      </button>
      <Slider
        label={t.light.level}
        value={level}
        valueText={t.light.percent.replace("{n}", String(level))}
        onChange={(value) => setLamp(house.lamp, value)}
      />
      <Slider
        label={t.light.color}
        value={house.cool}
        valueText={colorName}
        onChange={(value) => change({ cool: value })}
      />
      <button
        type="button"
        onClick={() => change({ lamps: allOff })}
        className="flex min-h-12 items-center justify-center gap-2 rounded-button border-2 border-primary font-semibold text-primary hover:bg-secondary"
      >
        <Power aria-hidden="true" className="size-5" />
        {t.light.allOff}
      </button>
    </div>
  );
}
