import {
  Blinds,
  Bot,
  Cctv,
  Lightbulb,
  type LucideIcon,
  Microwave,
  Speaker,
  Sprout,
  Thermometer,
  Tv,
  WashingMachine,
} from "lucide-react";
import type { House, LampKey, RoomKey } from "../state";
import type { HouseTexts } from "../texts";

// Evdeki her eşya: hangi odada, fotoğrafın (1074x756) neresinde
export const devices = {
  vacuum: { room: "living", x: 668, y: 530, Icon: Bot },
  tv: { room: "living", x: 545, y: 446, Icon: Tv },
  speaker: { room: "living", x: 461, y: 474, Icon: Speaker },
  indoor: { room: "living", x: 471, y: 396, Icon: Cctv },
  curtain: { room: "living", x: 345, y: 388, Icon: Blinds },
  livingLamp: { room: "living", x: 270, y: 420, Icon: Lightbulb },
  oven: { room: "kitchen", x: 822, y: 449, Icon: Microwave },
  washer: { room: "kitchen", x: 890, y: 466, Icon: WashingMachine },
  kitchenLamp: { room: "kitchen", x: 740, y: 470, Icon: Lightbulb },
  thermostat: { room: "bedroom", x: 738, y: 243, Icon: Thermometer },
  bedroomLamp: { room: "bedroom", x: 805, y: 283, Icon: Lightbulb },
  mower: { room: "garden", x: 235, y: 525, Icon: Sprout },
  poolLamp: { room: "garden", x: 107, y: 455, Icon: Lightbulb },
  gardenLamp: { room: "garden", x: 400, y: 620, Icon: Lightbulb },
} satisfies Record<string, { room: RoomKey; x: number; y: number; Icon: LucideIcon }>;

export type DeviceKey = keyof typeof devices;
export const deviceKeys = Object.keys(devices) as DeviceKey[];

// Lamba olan eşyalar ve evdeki lambaları
export const deviceLamps: Partial<Record<DeviceKey, LampKey>> = {
  livingLamp: "living",
  kitchenLamp: "kitchen",
  bedroomLamp: "bedroom",
  poolLamp: "pool",
  gardenLamp: "garden",
};

export type DeviceState = {
  on: boolean;
  status: string; // tabletteki ve ekran okuyucudaki kısa durum
  press: Partial<House>; // dokununca evde ne değişir
};

// Eşyanın şu anki hâli. Fotoğraftaki nokta da tabletteki kart da buradan okur.
export function readDevice(key: DeviceKey, house: House, t: HouseTexts["devices"]["status"]): DeviceState {
  const lamp = deviceLamps[key];
  if (lamp) {
    const on = house.lamps[lamp] > 0;
    return { on, status: on ? t.on : t.off, press: { lamp, lamps: { ...house.lamps, [lamp]: on ? 0 : 80 } } };
  }

  switch (key) {
    case "vacuum":
    case "mower": {
      const on = house[key] === "running";
      const working = key === "vacuum" ? t.vacuuming : t.mowing;
      const resting = house[key] === "paused" ? t.paused : t.dock;
      const status = !on ? resting : key === "vacuum" && house.bell ? t.waitsBell : working;
      return { on, status, press: { [key]: on ? "paused" : "running" } };
    }
    case "tv": {
      const on = house.tv !== "off";
      const status = !on ? t.off : house.bell ? t.door : house.tv === "game" ? t.game : t.film;
      return { on, status, press: { tv: on ? "off" : "game" } };
    }
    case "speaker":
      return { on: house.music, status: house.music ? t.playing : t.off, press: { music: !house.music } };
    case "indoor":
      return { on: house.lens, status: house.lens ? t.lensOpen : t.lensClosed, press: { lens: !house.lens } };
    case "curtain": {
      const open = house.curtainGoal < 50;
      return { on: open, status: open ? t.open : t.closed, press: { curtainGoal: open ? 100 : 0 } };
    }
    case "oven":
      return { on: house.oven, status: house.oven ? t.heating : t.off, press: { oven: !house.oven } };
    case "washer":
      return { on: house.washer, status: house.washer ? t.washing : t.ready, press: { washer: !house.washer } };
    default: // termostat: dokununca derece değişmez, yalnız ayarı açılır
      return { on: house.heat > 19, status: `${house.heat}°`, press: {} };
  }
}
