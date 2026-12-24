"use client";

import { ChevronsUp, Clapperboard, Gamepad2, Power } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useHouse } from "../../HouseProvider";
import type { HouseTexts } from "../../texts";
import { raiseKite } from "../visuals/kiteGame";
import { TvScreen } from "../visuals/TvScreen";

const sources = [
  { key: "film", Icon: Clapperboard },
  { key: "game", Icon: Gamepad2 },
  { key: "off", Icon: Power },
] as const;

// Televizyonun ayarı: evdeki ekranın büyüğü ve kaynak seçimi
export function TvPanel({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const still = useReducedMotion();
  const playable = house.tv === "game" && !house.bell && !still;

  return (
    <div>
      <div className="dark-zone relative aspect-video overflow-hidden rounded-button bg-dark">
        {house.tv === "off" && <p className="absolute inset-0 grid place-items-center text-sm text-on-dark">{t.tv.screenOff}</p>}
        <TvScreen tv={house.tv} bell={house.bell} doorText={t.tv.atDoor} className="absolute inset-0 size-full" />
        {/* Oyun oynanabilir: ekranın her yeri tek düğme, evdeki televizyonda da uçurtma yükselir */}
        {playable && (
          <button
            type="button"
            onClick={raiseKite}
            className="absolute inset-0 flex touch-manipulation items-end justify-end rounded-button p-2 focus-visible:-outline-offset-3"
          >
            <span className="flex items-center gap-1 rounded-full bg-dark/80 px-3 py-1 text-xs font-semibold text-on-dark">
              <ChevronsUp aria-hidden="true" className="size-4" />
              {t.tv.raise}
            </span>
          </button>
        )}
      </div>

      <div role="group" aria-label={t.tv.source} className="mt-2 grid grid-cols-3 gap-2">
        {sources.map(({ key, Icon }) => (
          <button
            key={key}
            type="button"
            aria-pressed={house.tv === key}
            onClick={() => change({ tv: key })}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-button text-xs font-semibold transition-colors ${
              house.tv === key ? "bg-primary text-on-primary" : "bg-surface hover:bg-secondary"
            }`}
          >
            <Icon aria-hidden="true" className="size-5" />
            {t.tv.sources[key]}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">{t.tv.bellHint}</p>
    </div>
  );
}
