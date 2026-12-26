"use client";

import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { useEffect, useEffectEvent, useRef } from "react";
import { useHouse } from "../HouseProvider";
import type { HouseTexts } from "../texts";
import { AutomationList } from "./AutomationList";
import { CarPanel } from "./CarPanel";
import { rooms } from "./rooms";
import { ThingPanel } from "./ThingPanel";
import { readThing } from "./things";
import type { StopKey, Thing, ThingKey } from "./types";
import type { AutomationControl } from "./useAutomation";

type Props = {
  t: HouseTexts;
  stop: StopKey;
  selected: ThingKey | null;
  onSelect: (key: ThingKey | null) => void;
  automation: AutomationControl;
};

// Fotoğrafın yanındaki tablet: odanın otomasyonları ve eşyaları, ya da seçilen eşyanın ayarı
export function RoomPanel({ t, stop, selected, onSelect, automation }: Props) {
  const { house, change } = useHouse();
  const panel = useRef<HTMLDivElement>(null);
  const lastThing = useRef<ThingKey | null>(null);
  const thing = rooms[stop].things.find((item) => item.key === selected);

  // Esc seçili eşyayı kapatır
  const close = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape" && selected) onSelect(null);
  });
  useEffect(() => {
    const press = (event: KeyboardEvent) => close(event);
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  // Basılan düğme kaybolunca odak boşa düşmesin: açılınca geri düğmesine, kapanınca eşyanın satırına geçer
  useEffect(() => {
    const target = selected ? "[data-back]" : `[data-thing="${lastThing.current}"]`;
    if (document.activeElement === document.body && (selected || lastThing.current)) {
      panel.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: true });
    }
    lastThing.current = selected;
  }, [selected]);

  // Eşyaya dokununca hemen çalışır, ayarı da açılır
  function pressThing({ key, control }: Thing) {
    const { press } = readThing(control, house, t);
    if (press) change(press);
    onSelect(key);
  }

  return (
    // Geniş ekranda koyu çerçeve sabit durur, uzun liste yalnız beyaz yüzeyin içinde kayar
    <div className="rounded-frame bg-dark p-2 shadow-card lg:h-full lg:p-3">
      <div key={stop} ref={panel} className="rounded-card bg-surface p-4 [scrollbar-width:thin] lg:h-full lg:overflow-y-auto">
        {thing ? (
          <ThingView key={thing.key} t={t} thing={thing} onBack={() => onSelect(null)} />
        ) : (
          <div className="grid gap-5">
            {stop === "carport" && <CarPanel t={t} />}
            <AutomationList t={t} stop={stop} automation={automation} />
            <section>
              <h3 className="text-lg font-semibold">{t.tour.thingsTitle}</h3>
              <ul className="mt-2 grid gap-2">
                {rooms[stop].things.map((item) => {
                  const { on, status } = readThing(item.control, house, t);
                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        data-thing={item.key}
                        onClick={() => pressThing(item)}
                        className="flex min-h-14 w-full items-center gap-3 rounded-button bg-bg px-3 text-left transition-colors hover:bg-secondary"
                      >
                        <item.Icon aria-hidden="true" className={`size-6 shrink-0 ${on ? "text-primary" : "text-muted"}`} />
                        <span className="flex-1">
                          <span className="block text-sm font-semibold">{t.tour.things[item.key].name}</span>
                          <span className="block text-xs text-muted">{status}</span>
                        </span>
                        <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        )}
        <a
          href="#rules-title"
          className="mt-3 flex min-h-11 w-fit items-center gap-1 rounded-button text-sm font-semibold text-primary hover:underline"
        >
          {t.tour.buildOwn}
          <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </div>
  );
}

// Seçilen eşya: adı, durumu, ne işe yaradığı ve ayarı
function ThingView({ t, thing, onBack }: { t: HouseTexts; thing: Thing; onBack: () => void }) {
  const { house } = useHouse();
  const { on, status } = readThing(thing.control, house, t);
  const { name, note } = t.tour.things[thing.key];

  return (
    <div>
      <button
        type="button"
        data-back
        onClick={onBack}
        className="-ml-2 flex min-h-11 items-center gap-1 rounded-button px-2 font-semibold text-primary hover:bg-secondary"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t.tour.back}
      </button>
      <div className="mt-1 flex items-center gap-3">
        <thing.Icon aria-hidden="true" className={`size-7 shrink-0 ${on ? "text-primary" : "text-muted"}`} />
        <h3 className="flex-1 text-lg font-semibold">{name}</h3>
        <span className="text-sm text-muted">{status}</span>
      </div>
      <p className="mt-1 mb-3 text-sm text-muted">{note}</p>
      <ThingPanel t={t} control={thing.control} />
    </div>
  );
}
