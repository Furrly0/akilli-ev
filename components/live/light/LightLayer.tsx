"use client";

import { Lightbulb, LightbulbOff } from "lucide-react";
import { useHouse } from "../HouseProvider";
import { Spot } from "../Spot";
import { photoLamps } from "../state";
import type { HouseTexts } from "../texts";

// Lambaların ev fotoğrafındaki yerleri
const places: Record<(typeof photoLamps)[number], { x: number; y: number }> = {
  living: { x: 420, y: 400 },
  kitchen: { x: 855, y: 412 },
  stairs: { x: 632, y: 430 },
  bedroom: { x: 770, y: 215 },
  pool: { x: 135, y: 455 },
  garden: { x: 560, y: 632 },
};

export function LightLayer({ t }: { t: HouseTexts }) {
  const { house, setLamp } = useHouse();

  return photoLamps.map((key) => {
    const on = house.lamps[key] > 0;
    return (
      <Spot
        key={key}
        {...places[key]}
        icon={on ? Lightbulb : LightbulbOff}
        label={t.light.lamps[key]}
        on={on}
        onPress={() => setLamp(key, on ? 0 : 80)}
      />
    );
  });
}
