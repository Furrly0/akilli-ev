"use client";

import { ArrowLeft, ChevronRight } from "lucide-react";
import { useHouse } from "../HouseProvider";
import { roomKeys, type RoomKey } from "../state";
import type { HouseTexts } from "../texts";
import { DevicePanel } from "./DevicePanel";
import { deviceKeys, devices, readDevice, type DeviceKey } from "./devices";

type Props = {
  t: HouseTexts;
  room: RoomKey | null;
  device: DeviceKey | null;
  onRoom: (room: RoomKey | null) => void;
  onDevice: (device: DeviceKey | null) => void;
  onPress: (device: DeviceKey) => void;
};

// Tabletteki cihazlar: önce oda, sonra odadaki eşyalar. Seçilen eşyanın ayarı satırın altında açılır.
export function DevicesControls({ t, room, device, onRoom, onDevice, onPress }: Props) {
  const { house } = useHouse();
  const read = (key: DeviceKey) => readDevice(key, house, t.devices.status);
  const inRoom = (key: RoomKey) => deviceKeys.filter((item) => devices[item].room === key);

  if (!room) {
    return (
      <div>
        <p className="font-semibold">{t.devices.pickRoom}</p>
        <div className="mt-3 grid gap-2">
          {roomKeys.map((key) => {
            const count = inRoom(key).filter((item) => read(item).on).length;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onRoom(key)}
                className="flex min-h-16 items-center justify-between gap-3 rounded-button bg-bg px-4 text-left hover:bg-secondary"
              >
                <span>
                  <span className="block font-semibold">{t.devices.rooms[key]}</span>
                  <span className="block text-sm text-muted">
                    {count ? t.devices.openCount.replace("{n}", String(count)) : t.devices.allQuiet}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="size-5" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">{t.devices.rooms[room]}</h3>
        <button
          type="button"
          onClick={() => onRoom(null)}
          className="flex min-h-11 items-center gap-1 rounded-button px-2 font-semibold text-primary hover:bg-secondary"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t.devices.back}
        </button>
      </div>
      <ul className="mt-1 grid gap-2">
        {inRoom(room).map((key) => {
          const { Icon } = devices[key];
          const { on, status } = read(key);
          const open = key === device;
          return (
            <li key={key} className="rounded-button bg-bg">
              <div className="flex items-center gap-1 pr-3">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => onDevice(open ? null : key)}
                  className="flex min-h-14 flex-1 items-center gap-3 rounded-button px-3 text-left"
                >
                  <Icon aria-hidden="true" className={`size-6 shrink-0 ${on ? "text-primary" : "text-muted"}`} />
                  <span>
                    <span className="block text-sm font-semibold">{t.devices.names[key]}</span>
                    <span className="block text-xs text-muted">{status}</span>
                  </span>
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={t.devices.names[key]}
                  onClick={() => onPress(key)}
                  className="grid h-11 w-14 place-items-center"
                >
                  <span className={`flex h-7 w-12 rounded-full p-1 transition-colors ${on ? "bg-primary" : "bg-muted"}`}>
                    <span className={`size-5 rounded-full bg-surface transition-transform ${on ? "translate-x-5" : ""}`} />
                  </span>
                </button>
              </div>
              {open && (
                <div className="px-3 pb-3">
                  <DevicePanel t={t} device={key} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <details className="mt-3 text-sm text-muted">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-primary">
          {t.appliances.howTitle}
        </summary>
        <p>{t.appliances.how}</p>
      </details>
    </div>
  );
}
