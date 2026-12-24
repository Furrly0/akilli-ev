import { Footprints } from "lucide-react";
import type { HouseTexts } from "../texts";
import type { Stop, Walk } from "./types";

const stops: Stop[] = ["entrance", "panel", "kitchen", "stairs", "tv", "living", "sofa"];

// Sahnenin altındaki duraklar. Yürürken aynı durağa ikinci kez basılırsa karakter hemen varır.
export function StopButtons({ t, walk }: { t: HouseTexts; walk: Walk }) {
  return (
    <div role="group" aria-label={t.walk.stopsLabel} className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
      {stops.map((stop) => {
        const going = walk.going === stop;
        const here = !walk.going && walk.at === stop;
        return (
          <button
            key={stop}
            type="button"
            aria-current={here ? "location" : undefined}
            onClick={() => walk.goTo(stop, going)}
            className={`flex min-h-12 flex-1 -outline-offset-3 shrink-0 items-center justify-center gap-2 rounded-button px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
              here ? "bg-primary text-on-primary" : going ? "bg-secondary" : "bg-surface hover:bg-secondary"
            }`}
          >
            {going && <Footprints aria-hidden="true" className="size-4" />}
            {t.walk.stops[stop]}
            {going && <span className="font-normal">{t.walk.going}</span>}
          </button>
        );
      })}
    </div>
  );
}
