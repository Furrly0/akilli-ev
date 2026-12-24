"use client";

import { useHouse } from "../HouseProvider";
import { Spot } from "../Spot";
import { roomKeys, type RoomKey } from "../state";
import type { HouseTexts } from "../texts";
import { deviceKeys, devices, readDevice, type DeviceKey } from "./devices";

// Oda adlarının ev fotoğrafındaki (1074x756) yerleri
const rooms: Record<RoomKey, { x: number; y: number }> = {
  living: { x: 400, y: 505 },
  kitchen: { x: 790, y: 580 },
  bedroom: { x: 680, y: 190 },
  garden: { x: 190, y: 662 },
};

type Props = {
  t: HouseTexts;
  room: RoomKey | null;
  onRoom: (room: RoomKey) => void;
  onPress: (device: DeviceKey) => void;
};

// Evin tamamında yalnız oda adları görünür; odaya girince o odanın eşyaları çıkar
export function DevicesLayer({ t, room, onRoom, onPress }: Props) {
  const { house } = useHouse();

  if (!room) {
    return roomKeys.map((key) => (
      <button
        key={key}
        type="button"
        onClick={() => onRoom(key)}
        style={{ left: `${(rooms[key].x / 1074) * 100}%`, top: `${(rooms[key].y / 756) * 100}%` }}
        className="absolute min-h-11 -translate-1/2 rounded-full bg-dark/80 px-4 text-sm font-semibold whitespace-nowrap text-on-dark ring-2 ring-on-dark transition hover:bg-accent hover:text-dark active:scale-97 md:text-base"
      >
        {t.devices.rooms[key]}
      </button>
    ));
  }

  return deviceKeys
    .filter((key) => devices[key].room === room)
    .map((key) => {
      const { x, y, Icon } = devices[key];
      const { on, status } = readDevice(key, house, t.devices.status);
      return (
        <Spot
          key={key}
          x={x}
          y={y}
          icon={Icon}
          label={`${t.devices.names[key]}: ${status}`}
          on={on}
          onPress={() => onPress(key)}
        />
      );
    });
}
