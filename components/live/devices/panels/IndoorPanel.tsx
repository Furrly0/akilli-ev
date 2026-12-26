"use client";

import { EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useHouse } from "../../HouseProvider";
import type { HouseTexts } from "../../texts";
import { PhotoLayers } from "../../tour/PhotoLayers";
import { livingCurtain, photos } from "../../tour/photos";
import type { Layer } from "../../tour/types";
import { HallVisual } from "../../tour/visuals/HallVisual";
import { LivingVisual } from "../../tour/visuals/LivingVisual";

// İki kamera, gezintideki odaların kendisine bakar: lamba, perde, televizyon ve kapı orada nasılsa burada da öyle
const cameras = {
  living: { ...photos("living"), lamp: "living", layers: livingCurtain, Visual: LivingVisual },
  entry: { ...photos("hall"), lamp: "hall", layers: [] as Layer[], Visual: HallVisual },
} as const;
const cameraKeys = ["living", "entry"] as const;
type CameraKey = (typeof cameraKeys)[number];

// Panjurun yatay çıtaları
const slats = "repeating-linear-gradient(var(--secondary) 0 12px, var(--muted) 12px 13px)";

// first: ilk açılan kamera
export function IndoorPanel({ t, first = "living" }: { t: HouseTexts; first?: CameraKey }) {
  const { house, change } = useHouse();
  const [camera, setCamera] = useState<CameraKey>(first);
  const { dark, lit, lamp, layers, Visual } = cameras[camera];

  // Lamba yanıyorsa görüntü renkli, sönükse gece görüşü gibi gri ve biraz açılmış
  const level = house.lamps[lamp];
  const tvLight = camera === "living" && house.tv !== "off";
  const gray = level > 0 ? 0 : tvLight ? 0.7 : 1;
  const brightness = level > 0 ? 1 : 1.35;

  return (
    <div className="grid gap-3">
      <div role="group" aria-label={t.indoor.pickCamera} className="grid grid-cols-2 gap-1 rounded-button bg-surface p-1">
        {cameraKeys.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === camera}
            onClick={() => setCamera(key)}
            className={`min-h-11 rounded-small px-2 text-sm font-semibold transition-colors ${
              key === camera ? "bg-primary text-on-primary" : "hover:bg-secondary"
            }`}
          >
            {t.indoor.cameras[key]}
          </button>
        ))}
      </div>

      <div className="relative aspect-video overflow-hidden rounded-button bg-dark">
        <div aria-hidden={!house.lens} className="absolute inset-0">
          {/* Tavandan bakıyormuş gibi: kadraj biraz yakın, zemine doğru */}
          <div
            key={camera}
            className="absolute inset-0 origin-[50%_85%] scale-112 transition-[filter] duration-500"
            style={{ filter: `grayscale(${gray}) brightness(${brightness})` }}
          >
            <PhotoLayers dark={dark} lit={lit} lamp={lamp} layers={layers} alt={t.indoor.imageAlt[camera]} />
            <Visual />
          </div>
          <p className="absolute inset-x-2 top-2 flex justify-between text-xs font-semibold text-on-dark">
            <span className="flex items-center gap-1.5 rounded-full bg-dark/80 px-2 py-0.5">
              <span className="size-2 rounded-full bg-accent" />
              {t.indoor.live}
            </span>
            <Clock />
          </p>
        </div>

        {/* Panjur: kapak kapanınca iner, açılınca kalkar */}
        <div
          aria-hidden={house.lens}
          className={`absolute inset-0 grid place-items-center border-b-4 border-muted transition-transform duration-700 ease-in-out ${
            house.lens ? "-translate-y-full" : ""
          }`}
          style={{ backgroundImage: slats }}
        >
          <p className="mx-4 flex items-center gap-2 rounded-button bg-surface px-3 py-2 text-sm font-semibold">
            <EyeOff aria-hidden="true" className="size-5 shrink-0" />
            {t.indoor.blind}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={house.lens}
        aria-label={t.indoor.shutter}
        onClick={() => change({ lens: !house.lens })}
        className="flex min-h-14 items-center justify-between gap-3 rounded-button bg-surface px-4 text-left hover:bg-secondary"
      >
        <span>
          <span className="block text-sm font-semibold">{t.indoor.shutter}</span>
          <span className="block text-xs text-muted">{house.lens ? t.indoor.open : t.indoor.closed}</span>
        </span>
        <span className={`flex h-7 w-12 rounded-full p-1 transition-colors ${house.lens ? "bg-primary" : "bg-muted"}`}>
          <span className={`size-5 rounded-full bg-surface transition-transform ${house.lens ? "translate-x-5" : ""}`} />
        </span>
      </button>

      <p className="text-sm text-muted">
        {t.indoor.rule} {t.indoor.noBedroom}
      </p>
    </div>
  );
}

// Görüntünün köşesindeki saat: ziyaretçinin kendi saati, her saniye ilerler
function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <span className="rounded-full bg-dark/80 px-2 py-0.5 tabular-nums">{now.toLocaleTimeString("tr-TR")}</span>;
}
