"use client";

import { useEffect, useRef, useState } from "react";
import { useHouse } from "../HouseProvider";
import type { HouseTexts } from "../texts";
import { automations } from "./automations";
import { RoomPanel } from "./RoomPanel";
import { rooms } from "./rooms";
import { RoomStrip } from "./RoomStrip";
import { readThing } from "./things";
import { TourStage } from "./TourStage";
import type { Thing, ThingKey } from "./types";
import { useAutomation } from "./useAutomation";
import { useTour } from "./useTour";

// "Evde gez": fotoğraf sahnesi, durum satırı, oda şeridi ve odanın paneli
export default function TourMode({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const automation = useAutomation();
  const [selected, setSelected] = useState<ThingKey | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const focusStage = () => stage.current?.focus({ preventScroll: true });

  const tour = useTour(() => {
    // Odadan çıkınca gösteri biter: kaçak, kesinti, zil ve boş ev hâli öbür odaya taşınmaz
    if (automation.running || automation.done) change({ leak: false, grid: true, bell: false, guard: "home" });
    automation.stop();
    setSelected(null);
    // Basılan kapı kaybolacak: odak sahneye geçer. Şeritten gidildiyse düğmede kalır.
    if (stage.current?.contains(document.activeElement)) focusStage();
  });

  // Mod açılınca sahne ekranın altında kalıyorsa sayfa ona kayar
  useEffect(() => {
    stage.current?.scrollIntoView({ block: innerWidth < 1024 ? "start" : "nearest" });
  }, []);

  function press(thing: Thing) {
    const action = readThing(thing.control, house, t).press;
    if (action) change(action);
    setSelected(thing.key);
  }

  // Durum satırı: otomasyonun adımı, yoksa bulunulan oda, en başta ne yapılacağı
  const { running, done } = automation;
  const arrived = t.tour.arrived.replace("{room}", t.tour.stops[tour.at]).replace("{n}", String(rooms[tour.at].things.length));
  const message = running
    ? t.tour.automations[running.key].steps[running.step]
    : done
      ? t.tour.automations[done].steps.at(-1)
      : tour.moved
        ? arrived
        : t.tour.hint;

  return (
    // Geniş ekranda site kolonundan taşar ama pencerenin boyuna ve kenarlarına sığar
    <div className="grid grid-cols-1 gap-3 [--tour:min(100vw_-_3.5rem,85rem,max(56rem,(100svh_-_15rem)*16/9_+_22.5rem))] lg:mx-[calc(50%-var(--tour)/2)] lg:grid-cols-[minmax(0,1fr)_21rem] lg:grid-rows-[auto_auto_1fr] lg:gap-x-6">
      <div className="sticky top-18 z-10 min-w-0 max-md:-mx-5 md:static">
        <TourStage
          t={t}
          tour={tour}
          selected={selected}
          focus={automations.find((automation) => automation.key === running?.key)?.focus}
          busy={running !== null}
          onPress={press}
          onDoor={(door) => {
            focusStage();
            tour.goTo(door.to, door);
          }}
          onSkip={() => {
            focusStage();
            tour.skip();
          }}
          ref={stage}
        />
      </div>

      <p role="status" className="flex min-h-11 items-center font-semibold">
        {tour.trip ? "" : message}
      </p>

      <RoomStrip t={t} tour={tour} className="self-start max-md:order-last" />

      {/* Geniş ekranda panel sahne, durum satırı ve şeritle aynı hizada biter */}
      <div className="min-w-0 lg:relative lg:col-start-2 lg:row-span-3 lg:row-start-1">
        <div className="max-md:**:scroll-mt-[calc(46svh+6rem)] lg:absolute lg:inset-0">
          <RoomPanel t={t} stop={tour.at} selected={selected} onSelect={setSelected} automation={automation} />
        </div>
      </div>
    </div>
  );
}
