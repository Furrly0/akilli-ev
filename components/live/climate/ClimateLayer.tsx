"use client";

import { ArrowDown, ArrowUp, Blinds, Check, Grid2x2, Wind } from "lucide-react";
import { useHouse } from "../HouseProvider";
import { Spot } from "../Spot";
import type { HouseTexts } from "../texts";
import { AirFlow } from "./AirFlow";
import { roomGoal, roomKeys, useRoomTemps, type RoomKey } from "./useRoomTemps";

// Odaların ev fotoğrafındaki (1074x756) yeri: x, y etiketin ortası; glow renk yayılan alan
const rooms: Record<RoomKey, { x: number; y: number; glow: [left: number, top: number, width: number, height: number] }> = {
  bedroom: { x: 660, y: 190, glow: [410, 110, 500, 255] },
  living: { x: 400, y: 532, glow: [225, 355, 355, 215] },
  kitchen: { x: 790, y: 575, glow: [670, 385, 225, 240] },
};

const percentX = (x: number) => `${(x / 1074) * 100}%`;
const percentY = (y: number) => `${(y / 756) * 100}%`;

export function ClimateLayer({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const temps = useRoomTemps(house.heat, house.window);
  const curtainOpen = house.curtainGoal < 50;

  function roomState(room: RoomKey) {
    const goal = roomGoal(room, house.heat, house.window);
    if (temps[room] === goal) return "steady";
    return temps[room] < goal ? "heating" : "cooling";
  }

  return (
    <>
      {roomKeys.map((room) => {
        const state = roomState(room);
        const [left, top, width, height] = rooms[room].glow;
        const place = { left: percentX(left), top: percentY(top), width: percentX(width), height: percentY(height) };
        // Isınan oda amber, soğuyan oda yeşil; hedefe gelince ikisi de söner
        return (
          <div key={room} aria-hidden="true" className="pointer-events-none absolute" style={place}>
            <div
              className={`absolute inset-0 bg-radial-[closest-side] from-accent to-transparent transition duration-300 ease-out ${
                state === "heating" ? "opacity-45" : "scale-75 opacity-0"
              }`}
            />
            <div
              className={`absolute inset-0 bg-radial-[closest-side] from-primary to-transparent transition duration-300 ease-out ${
                state === "cooling" ? "opacity-60" : "scale-75 opacity-0"
              }`}
            />
          </div>
        );
      })}

      {house.window && <AirFlow />}

      {roomKeys.map((room) => {
        const state = roomState(room);
        const Icon = { heating: ArrowUp, cooling: ArrowDown, steady: Check }[state];
        return (
          <p
            key={room}
            style={{ left: percentX(rooms[room].x), top: percentY(rooms[room].y) }}
            className="pointer-events-none absolute flex -translate-1/2 flex-col items-center rounded-small bg-dark/80 px-2 py-0.5 text-xs whitespace-nowrap text-on-dark sm:flex-row sm:gap-2 sm:px-3 sm:py-1 sm:text-sm"
          >
            {t.climate.rooms[room]}
            <span className="flex items-center gap-1 font-semibold tabular-nums">
              {temps[room].toFixed(1).replace(".", t.climate.decimal)}°
              <Icon aria-hidden="true" className="size-3.5" />
            </span>
          </p>
        );
      })}

      {/* Ekran okuyucu her 0,1 dereceyi değil, yalnız durum değişimini duyar */}
      <p aria-live="polite" className="sr-only">
        {roomKeys.map((room) => `${t.climate.rooms[room]}: ${t.climate[roomState(room)]}`).join(", ")}
      </p>

      <Spot
        x={285}
        y={400}
        icon={Blinds}
        label={t.climate.curtain}
        on={curtainOpen}
        onPress={() => change({ curtainGoal: curtainOpen ? 100 : 0 })}
      />
      <Spot
        x={428}
        y={388}
        icon={house.window ? Wind : Grid2x2}
        label={t.climate.window}
        on={house.window}
        onPress={() => change({ window: !house.window })}
      />
    </>
  );
}
