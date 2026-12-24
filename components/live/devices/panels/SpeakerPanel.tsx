"use client";

import { Pause, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useHouse } from "../../HouseProvider";
import { Slider } from "../../Slider";
import type { HouseTexts } from "../../texts";

// Ses çubuklarının en yüksek hâli (1 = tam boy)
const bars = [0.5, 0.85, 0.6, 1, 0.7];

export function SpeakerPanel({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const reducedMotion = useReducedMotion();
  const Icon = house.music ? Pause : Play;
  const status = !house.music ? t.indoor.paused : house.bell ? t.indoor.bell : t.indoor.playing;
  const loudness = house.bell ? 0.35 : 1; // kapı çalınca müzik kısılır

  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3 rounded-button bg-surface p-3">
        <button
          type="button"
          aria-label={house.music ? t.indoor.pause : t.indoor.play}
          onClick={() => change({ music: !house.music })}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-on-primary transition hover:bg-primary-hover active:scale-97"
        >
          <Icon aria-hidden="true" className="size-5" />
        </button>
        <div className="flex-1">
          <p className="font-semibold">{t.indoor.track}</p>
          <p aria-live="polite" className="text-xs text-muted">
            {status}
          </p>
        </div>
        {/* Ses çubukları: çalarken iner kalkar, durunca alçalır */}
        <div aria-hidden="true" className="flex h-8 items-end gap-1">
          {bars.map((bar, index) => {
            const top = bar * loudness;
            const moving = house.music && !reducedMotion;
            return (
              <motion.span
                key={index}
                className="h-full w-1 origin-bottom rounded-full bg-primary"
                initial={false}
                animate={{ scaleY: moving ? [top * 0.35, top, top * 0.35] : house.music ? top : 0.12 }}
                transition={{
                  duration: moving ? 1.1 + index * 0.17 : 0.3,
                  repeat: moving ? Infinity : 0,
                  ease: "easeInOut",
                }}
              />
            );
          })}
        </div>
      </div>
      <Slider
        label={t.indoor.volume}
        value={house.volume}
        valueText={t.light.percent.replace("{n}", String(house.volume))}
        onChange={(value) => change({ volume: value })}
      />
      <p className="text-sm text-muted">{t.indoor.silent}</p>
    </div>
  );
}
