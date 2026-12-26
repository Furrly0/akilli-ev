import { useEffect, useRef } from "react";
import { useHouse } from "../HouseProvider";
import type { HouseTexts } from "../texts";
import { rooms } from "./rooms";
import { stopKeys } from "./types";
import type { Tour } from "./useTour";

// Oda şeridi: istenen odaya doğrudan gidilir, küçük amber kare o odanın ışığının yandığını söyler
export function RoomStrip({ t, tour, className }: { t: HouseTexts; tour: Tour; className: string }) {
  const { house } = useHouse();
  const { at, still, goTo } = tour;
  const strip = useRef<HTMLDivElement>(null);

  // Telefonda bulunulan oda şeridin ortasına gelir; yalnız şerit kayar, sayfa kaymaz
  useEffect(() => {
    const box = strip.current;
    const button = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !button) return;
    box.scrollTo({ left: button.offsetLeft - (box.clientWidth - button.offsetWidth) / 2, behavior: still ? "instant" : "smooth" });
  }, [at, still]);

  return (
    <div ref={strip} role="group" aria-label={t.tour.stopsLabel} className={`relative flex gap-1 overflow-x-auto [scrollbar-width:none] ${className}`}>
      {stopKeys.map((stop) => {
        const { lamp } = rooms[stop];
        const here = stop === at;
        return (
          <button
            key={stop}
            type="button"
            aria-current={here ? "location" : undefined}
            onClick={() => goTo(stop)}
            className={`relative min-h-12 flex-1 shrink-0 rounded-button px-2.5 text-sm font-semibold whitespace-nowrap -outline-offset-3 transition-colors max-md:px-4 ${
              here ? "bg-primary text-on-primary focus-visible:outline-accent" : "bg-surface hover:bg-secondary"
            }`}
          >
            {t.tour.stops[stop]}
            {lamp && house.lamps[lamp] > 0 && (
              <>
                <span className="sr-only">, {t.tour.lightOn}</span>
                <span aria-hidden="true" className="absolute top-1.5 right-1.5 size-2 rounded-window bg-accent" />
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
