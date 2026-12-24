"use client";

import {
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
import { readDevice, type DeviceKey } from "./devices/devices";
import { DevicesControls } from "./devices/DevicesControls";
import { DoorbellCard } from "./devices/DoorbellCard";
import { EnergyControls } from "./energy/EnergyControls";
import { useHouse } from "./HouseProvider";
import { LightControls } from "./light/LightControls";
import { SecurityControls } from "./security/SecurityControls";
import { lampKeys, systemKeys, type RoomKey, type SystemKey } from "./state";
import type { HouseTexts } from "./texts";

const controls = { light: LightControls, climate: ClimateControls, security: SecurityControls, energy: EnergyControls };

const systemIcons = {
  devices: Plug,
  light: Lightbulb,
  climate: Thermometer,
  security: ShieldCheck,
  energy: Zap,
};

export const sceneIcons = { home: HouseIcon, movie: Clapperboard, game: Gamepad2, night: MoonStar, away: DoorOpen };

// Kumandada ne açık: sistem, oda ve eşya. Duvar tableti de cep telefonu da bunu kullanır.
export function useTablet(t: HouseTexts) {
  const { house, change } = useHouse();
  const [system, setSystem] = useState<SystemKey>("devices");
  const [room, setRoom] = useState<RoomKey | null>(null); // açık oda, null: evin tamamı
  const [device, setDevice] = useState<DeviceKey | null>(null); // ayarı açık olan eşya
  const [message, setMessage] = useState<{ to: DeviceKey | null; id: number }>({ to: null, id: 0 }); // son dokunuş

  // Esc odadan çıkarır, evin tamamına döner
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

  // Eşyaya dokununca hemen çalışır, ayarı da açılır
  function pressDevice(key: DeviceKey) {
    change(readDevice(key, house, t.devices.status).press);
    setDevice(key);
    setMessage({ to: key, id: message.id + 1 });
  }

  return { system, room, device, message, openRoom, openSystem, setDevice, pressDevice };
}

// Kumandanın ekranı: özet, kapı zili, beş sekme ve seçili sistemin ayarları. Çerçevesini kullanan yer çizer.
export function HouseTablet({ t, tablet }: { t: HouseTexts; tablet: ReturnType<typeof useTablet> }) {
  const { house } = useHouse();
  const { system, room, device, openRoom, openSystem, setDevice, pressDevice } = tablet;
  const lightsOn = lampKeys.filter((key) => house.lamps[key] > 0).length;
  const Controls = system === "devices" ? null : controls[system];

  return (
    <>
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
    </>
  );
}
