"use client";

import { ArrowLeft, Footprints, SlidersHorizontal } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { ClimateLayer } from "./climate/ClimateLayer";
import { devices } from "./devices/devices";
import { DevicesLayer } from "./devices/DevicesLayer";
import { MessageLine } from "./devices/visuals/MessageLine";
import { EnergyLayer } from "./energy/EnergyLayer";
import { getDaylight } from "./energy/power";
import { HousePhoto } from "./HousePhoto";
import { useHouse } from "./HouseProvider";
import { HouseTablet, sceneIcons, useTablet } from "./HouseTablet";
import { LightLayer } from "./light/LightLayer";
import { SecurityLayer } from "./security/SecurityLayer";
import { sceneKeys, type RoomKey } from "./state";
import type { HouseTexts } from "./texts";
import type { StopKey } from "./tour/types";

// Her sistemin evin üstündeki dokunma noktaları (cihazlarınki aşağıda, kamerayla birlikte)
const layers = { light: LightLayer, climate: ClimateLayer, security: SecurityLayer, energy: EnergyLayer };

// Gezme modu yalnız seçilince iner; o sırada yerinde aynı boyda koyu bir kutu durur
const TourMode = dynamic(() => import("./tour/TourMode"), {
  ssr: false,
  loading: () => <div className="aspect-video rounded-card bg-dark max-md:h-[46svh] max-md:w-full" />,
});

const modes = [
  { key: "manage", Icon: SlidersHorizontal },
  { key: "walk", Icon: Footprints },
] as const;

const photoSizes = "(min-width: 1280px) 792px, (min-width: 1024px) 64vw, (min-width: 768px) 56vw, 92vw";

export function LiveHouse({ t }: { t: HouseTexts }) {
  const [mode, setMode] = useState<"manage" | "walk">("manage");
  const [start, setStart] = useState<StopKey>("living"); // gezinti hangi odadan başlar
  const visited = useRef(new Set<StopKey>()); // gezilen odalar: ışık yalnız ilk girişte karşılar

  return (
    <section aria-labelledby="live-title" className="container-site py-12 lg:py-16">
      <div className="grid gap-4 lg:grid-cols-2 lg:items-end">
        <h2 id="live-title" className="text-4xl font-semibold tracking-tight md:text-6xl">
          {t.title}
        </h2>
        <p className="max-w-lg text-lg text-muted">{t.text}</p>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div role="group" aria-label={t.tour.modes.label} className="grid w-full grid-cols-2 gap-1 rounded-card bg-surface p-1.5 md:w-auto">
          {modes.map(({ key, Icon }) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === mode}
              onClick={() => {
                setStart("living");
                setMode(key);
              }}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-button px-3 font-semibold transition active:scale-97 md:px-5 ${
                key === mode ? "bg-primary text-on-primary" : "hover:bg-secondary"
              }`}
            >
              {/* Gezme modunun simgesi amber zeminde durur, göze ilk o çarpar */}
              <span className={`grid size-8 place-items-center rounded-full ${key === "walk" ? "bg-accent text-text" : ""}`}>
                <Icon aria-hidden="true" className="size-5" />
              </span>
              {t.tour.modes[key]}
            </button>
          ))}
        </div>
        {mode === "walk" && <p className="text-muted">{t.tour.intro}</p>}
      </div>

      {mode === "walk" ? (
        <div className="mt-4">
          <TourMode t={t} visited={visited} start={start} />
        </div>
      ) : (
        <ManageMode
          t={t}
          onWalk={(room) => {
            setStart(room);
            setMode("walk");
          }}
        />
      )}
    </section>
  );
}

// "Evi yönet": solda evin tamamı, sağda duvar tableti
function ManageMode({ t, onWalk }: { t: HouseTexts; onWalk: (room: RoomKey) => void }) {
  const { house, playScene } = useHouse();
  const tablet = useTablet(t);
  const { system, room, message, openRoom, pressDevice } = tablet;
  const Layer = system === "devices" ? null : layers[system];

  return (
    <>
      {/* Tablet uzasa da ev görünür: fotoğraf telefonda üstte, daha geniş ekranda solda sabit kalır */}
      <div className="mt-4 flex flex-col gap-4 md:grid md:grid-cols-12 lg:gap-6">
        <div className="contents md:sticky md:top-24 md:col-span-7 md:block md:self-start lg:col-span-8">
          <div className="sticky top-18 z-10 md:relative md:top-0">
            <HousePhoto
              alt={t.houseAlt}
              sizes={photoSizes}
              eager
              room={room}
              daylight={system === "energy" ? getDaylight(house.hour) : undefined}
            >
              {Layer ? (
                <Layer t={t} />
              ) : (
                <>
                  <MessageLine target={message.to && devices[message.to]} id={message.id} />
                  <DevicesLayer t={t} room={room} onRoom={openRoom} onPress={pressDevice} />
                </>
              )}
            </HousePhoto>
            {room && (
              <div className="absolute inset-x-3 bottom-3 flex flex-wrap justify-between gap-2 font-semibold">
                <button
                  type="button"
                  onClick={() => openRoom(null)}
                  className="flex min-h-11 items-center gap-2 rounded-button bg-dark/80 px-4 text-on-dark hover:bg-dark"
                >
                  <ArrowLeft aria-hidden="true" className="size-5" />
                  {t.devices.whole}
                </button>
                {/* Seçili odanın içine girer: gezinti o odadan başlar */}
                <button
                  type="button"
                  onClick={() => onWalk(room)}
                  className="flex min-h-11 items-center gap-2 rounded-button bg-accent px-4 text-dark hover:bg-surface"
                >
                  <Footprints aria-hidden="true" className="size-5" />
                  {t.tour.modes.enter}
                </button>
              </div>
            )}
          </div>

          {/* Sahneler: tek dokunuşla bütün ev değişir */}
          <div role="group" aria-label={t.scenesTitle} className="grid grid-cols-2 gap-2 md:mt-4 lg:grid-cols-5">
            {sceneKeys.map((key) => {
              const Icon = sceneIcons[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => playScene(key)}
                  className="flex min-h-14 items-center justify-center gap-2 rounded-button bg-surface px-3 font-semibold transition last:col-span-2 hover:bg-secondary active:scale-97 lg:last:col-span-1"
                >
                  <Icon aria-hidden="true" className="size-5" />
                  {t.scenes[key]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tablet: seçili sistemin en çok dört ayarı */}
        <div role="group" aria-label={t.tablet} className="flex flex-col rounded-frame bg-dark p-3 md:col-span-5 md:p-2 lg:col-span-4 lg:p-3">
          <div className="flex flex-1 flex-col rounded-card bg-surface p-4">
            <HouseTablet t={t} tablet={tablet} />
          </div>
        </div>
      </div>
    </>
  );
}
