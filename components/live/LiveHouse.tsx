"use client";

import {
  ArrowLeft,
  Clapperboard,
  DoorOpen,
  Gamepad2,
  House as HouseIcon,
  Lightbulb,
  MoonStar,
  Plug,
  ShieldCheck,
  Thermometer,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ClimateControls } from "./climate/ClimateControls";
import { ClimateLayer } from "./climate/ClimateLayer";
import { devices, readDevice, type DeviceKey } from "./devices/devices";
import { DevicesControls } from "./devices/DevicesControls";
import { DevicesLayer } from "./devices/DevicesLayer";
import { DoorbellCard } from "./devices/DoorbellCard";
import { MessageLine } from "./devices/visuals/MessageLine";
import { EnergyControls } from "./energy/EnergyControls";
import { EnergyLayer } from "./energy/EnergyLayer";
import { getDaylight } from "./energy/power";
import { HousePhoto } from "./HousePhoto";
import { useHouse } from "./HouseProvider";
import { LightControls } from "./light/LightControls";
import { LightLayer } from "./light/LightLayer";
import { SecurityControls } from "./security/SecurityControls";
import { SecurityLayer } from "./security/SecurityLayer";
import { lampKeys, sceneKeys, systemKeys, type RoomKey, type SystemKey } from "./state";
import type { HouseTexts } from "./texts";

// Dört sistemin iki parçası var: evin üstündeki dokunma noktaları ve tabletteki ayarlar
const systems = {
  light: { Layer: LightLayer, Controls: LightControls },
  climate: { Layer: ClimateLayer, Controls: ClimateControls },
  security: { Layer: SecurityLayer, Controls: SecurityControls },
  energy: { Layer: EnergyLayer, Controls: EnergyControls },
};

const systemIcons = {
  devices: Plug,
  light: Lightbulb,
  climate: Thermometer,
  security: ShieldCheck,
  energy: Zap,
};

const sceneIcons = { home: HouseIcon, movie: Clapperboard, game: Gamepad2, night: MoonStar, away: DoorOpen };

const photoSizes = "(min-width: 1280px) 792px, (min-width: 1024px) 64vw, (min-width: 768px) 56vw, 92vw";

export function LiveHouse({ t }: { t: HouseTexts }) {
  const { house, change, playScene } = useHouse();
  const [system, setSystem] = useState<SystemKey>("devices");
  const [room, setRoom] = useState<RoomKey | null>(null); // kameranın baktığı oda, null: evin tamamı
  const [device, setDevice] = useState<DeviceKey | null>(null); // tablette ayarı açık olan eşya
  const [message, setMessage] = useState<{ to: DeviceKey | null; id: number }>({ to: null, id: 0 }); // son dokunuş
  const lightsOn = lampKeys.filter((key) => house.lamps[key] > 0).length;

  // Esc kamerayı evin tamamına geri götürür
  useEffect(() => {
    if (!room) return;
    const back = (event: KeyboardEvent) => event.key === "Escape" && setRoom(null);
    addEventListener("keydown", back);
    return () => removeEventListener("keydown", back);
  }, [room]);

  function openRoom(next: RoomKey | null) {
    setRoom(next);
    setDevice(null);
  }

  function openSystem(next: SystemKey) {
    setSystem(next);
    openRoom(null);
  }

  // Eşyaya dokununca hemen çalışır, ayarı da tablette açılır
  function pressDevice(key: DeviceKey) {
    change(readDevice(key, house, t.devices.status).press);
    setDevice(key);
    setMessage({ to: key, id: message.id + 1 });
  }

  const Layer = system === "devices" ? null : systems[system].Layer;
  const Controls = system === "devices" ? null : systems[system].Controls;

  return (
    <section aria-labelledby="live-title" className="container-site py-12 lg:py-16">
      <div className="grid gap-4 lg:grid-cols-2 lg:items-end">
        <h2 id="live-title" className="text-4xl font-semibold tracking-tight md:text-6xl">
          {t.title}
        </h2>
        <p className="max-w-lg text-lg text-muted">{t.text}</p>
      </div>

      {/* Tablet uzasa da ev görünür: fotoğraf telefonda üstte, daha geniş ekranda solda sabit kalır */}
      <div className="mt-8 flex flex-col gap-4 md:grid md:grid-cols-12 lg:gap-6">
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
              <button
                type="button"
                onClick={() => openRoom(null)}
                className="absolute bottom-3 left-3 flex min-h-11 items-center gap-2 rounded-button bg-dark/80 px-4 font-semibold text-on-dark hover:bg-dark"
              >
                <ArrowLeft aria-hidden="true" className="size-5" />
                {t.devices.whole}
              </button>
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
            <p aria-live="polite" className="flex justify-between gap-2 text-sm text-muted">
              <span>
                {t.summary.lights}: {lightsOn}
              </span>
              <span>
                {t.summary.heat}: {house.heat}°
              </span>
              <span>
                {t.summary.door}: {house.locked ? t.summary.locked : t.summary.open}
              </span>
            </p>
            <DoorbellCard t={t} />
            <div className="mt-3 grid grid-cols-5 gap-1 rounded-button bg-bg p-1">
              {systemKeys.map((key) => {
                const Icon = systemIcons[key];
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={key === system}
                    onClick={() => openSystem(key)}
                    className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-small text-[0.6875rem] font-semibold transition-colors lg:text-xs ${
                      key === system ? "bg-primary text-on-primary" : "hover:bg-secondary"
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                    {t.systems[key]}
                  </button>
                );
              })}
            </div>
            <motion.div
              key={`${system}-${room}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-4 flex-1"
            >
              {Controls ? (
                <Controls t={t} />
              ) : (
                <DevicesControls
                  t={t}
                  room={room}
                  device={device}
                  onRoom={openRoom}
                  onDevice={setDevice}
                  onPress={pressDevice}
                />
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
