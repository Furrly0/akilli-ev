"use client";

import { Bot, Refrigerator, SolarPanel, Sprout, WashingMachine, WavesLadder } from "lucide-react";
import { useState } from "react";
import { Scene, type SharedProps } from "@/components/day/Scene";
import { ScenePhoto } from "@/components/day/ScenePhoto";
import type dayTexts from "@/content/day.json";

type Props = { t: typeof dayTexts.tr.work; shared: SharedProps };

// Cihazların fotoğraftaki yeri: soldan ve üstten yüzde
const devices = [
  { id: "solar", icon: SolarPanel, left: 67, top: 11 },
  { id: "fridge", icon: Refrigerator, left: 78, top: 55 },
  { id: "washer", icon: WashingMachine, left: 84.3, top: 60.5 },
  { id: "vacuum", icon: Bot, left: 58, top: 68.4 },
  { id: "mower", icon: Sprout, left: 41.4, top: 72.4 },
  { id: "pool", icon: WavesLadder, left: 28, top: 59.7 },
] as const;

type DeviceId = (typeof devices)[number]["id"];

const dotBase = "block rounded-full border-surface transition-transform";
const dotColor = { on: "scale-125 bg-primary ring-2 ring-primary", off: "bg-dark/70" };

const buttonBase =
  "flex min-h-11 items-center gap-2 rounded-button border border-primary px-3 text-sm font-semibold";
const buttonColor = { on: "bg-primary text-on-primary", off: "text-primary hover:bg-secondary" };

// Bilgi kartı fotoğrafın altında durur; geniş ekranda fotoğrafın boş gökyüzüne geçer
const infoBelow = "mt-4 min-h-36 rounded-card bg-surface p-4 shadow-card";
const infoOnSky = "lg:absolute lg:left-5 lg:top-5 lg:mt-0 lg:min-h-0 lg:w-72";

// 12.30: evdeki bir cihaz seçilince o an ne yaptığı bilgi kartında görünür.
// Geniş ekranda fotoğraftaki noktalara, dar ekranda fotoğrafın altındaki düğmelere basılır.
export function HouseScene({ t, shared }: Props) {
  const [selected, setSelected] = useState<DeviceId>("fridge");
  const info = t.devices[selected];
  const photo = { src: "/gorseller/ev-yeni.webp", alt: t.imageAlt, width: 1344, height: 756 };

  const dots = devices.map(({ id, left, top }) => {
    const dot = `${dotBase} ${dotColor[id === selected ? "on" : "off"]}`;
    return (
      <div key={id} style={{ left: `${left}%`, top: `${top}%` }} className="absolute -translate-1/2">
        {/* Dar ekranda nokta yalnız yerini gösterir, düğme değildir */}
        <span aria-hidden="true" className={`size-2.5 border-2 lg:hidden ${dot}`} />
        <button
          type="button"
          aria-label={t.devices[id].name}
          aria-pressed={id === selected}
          onClick={() => setSelected(id)}
          className="hidden size-11 cursor-pointer place-items-center rounded-full hover:bg-surface/50 lg:grid"
        >
          <span className={`size-5 border-3 ${dot}`} />
        </button>
      </div>
    );
  });

  const media = (
    <div className="relative">
      <ScenePhoto photo={photo} clipTexts={shared.clipTexts}>
        {dots}
      </ScenePhoto>

      <div role="group" aria-label={t.devicesLabel} className="mt-4 flex flex-wrap gap-2 lg:hidden">
        {devices.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === selected}
            onClick={() => setSelected(id)}
            className={`${buttonBase} ${buttonColor[id === selected ? "on" : "off"]}`}
          >
            <Icon aria-hidden="true" className="size-4" />
            {t.devices[id].name}
          </button>
        ))}
      </div>

      <div aria-live="polite" className={`${infoBelow} ${infoOnSky}`}>
        <p className="text-sm text-muted">{info.name}</p>
        <p className="mt-1 font-heading text-2xl font-semibold">{info.state}</p>
        <p className="mt-2">{info.text}</p>
      </div>
    </div>
  );

  return (
    <Scene
      {...shared}
      hour="12:30"
      tone="noon"
      layout="wide"
      title={t.title}
      text={t.text}
      media={media}
      note={t.hint}
    />
  );
}
