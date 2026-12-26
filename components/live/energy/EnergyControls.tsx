"use client";

import { ArrowDown, ArrowUp, Car, Check, Minus, Pause } from "lucide-react";
import { useEffect, useState } from "react";
import { Switch } from "@/components/systems/Switch";
import { useHouse } from "../HouseProvider";
import { Slider } from "../Slider";
import type { HouseTexts } from "../texts";
import { getPower } from "./power";

const startLevel = 46; // "Bir Gün" sayfasındaki arabayla aynı doluluk (%)

// Tabletteki enerji ayarları: saat, şebeke, araba ve canlı özet
export function EnergyControls({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const [carLevel, setCarLevel] = useState(startLevel); // arabanın doluluğu (%)
  const power = getPower(house);
  const charging = power.car > 0;
  const away = house.carOut === house.myCar; // yoldaki araba şarj edilemez

  // Araba şarjdayken doluluk artar; yavaşlayınca daha seyrek artar, dolunca şarj biter
  useEffect(() => {
    if (!charging) return;
    const timer = setTimeout(
      () => {
        const next = carLevel >= 100 ? startLevel : carLevel + 1; // dolu araba yeniden takılırsa gösterim baştan başlar
        setCarLevel(next);
        if (next === 100) change({ car: false });
      },
      power.slowed ? 2400 : 1000,
    );
    return () => clearTimeout(timer);
  });

  const time = `${String(Math.floor(house.hour)).padStart(2, "0")}${t.energy.timeMark}${house.hour % 1 ? "30" : "00"}`;
  const carState = away
    ? t.energy.carAway
    : !house.grid
    ? t.energy.carOutage
    : power.slowed
      ? t.energy.carSlowed
      : charging
        ? t.energy.carCharging
        : carLevel >= 100
          ? t.energy.carFull
          : t.energy.carStopped;

  return (
    <div className="grid gap-3">
      <Slider
        label={t.energy.hour}
        value={house.hour}
        valueText={time}
        min={6}
        max={22}
        step={0.5}
        onChange={(hour) => change({ hour })}
      />

      <div className="rounded-card bg-bg px-4 py-1">
        <Switch
          label={t.energy.grid}
          on={house.grid}
          stateText={house.grid ? t.on : t.off}
          onChange={(grid) => change({ grid })}
        />
        {/* Kesinti: ne çalışıyor, ne durdu */}
        {!house.grid && (
          <ul className="mt-2 grid gap-1 pb-3 text-sm">
            <li className="flex gap-2">
              <Check aria-hidden="true" className="size-5 shrink-0 text-primary" />
              {t.energy.working}
            </li>
            <li className="flex gap-2">
              <Pause aria-hidden="true" className="size-5 shrink-0 text-error" />
              {t.energy.stopped}
            </li>
          </ul>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={house.car && house.grid}
        aria-disabled={!house.grid || away}
        aria-label={t.energy.car}
        aria-describedby="car-state"
        onClick={() => house.grid && !away && change({ car: !house.car })}
        className="rounded-card bg-bg p-4 text-left aria-disabled:cursor-not-allowed"
      >
        <span className="flex items-center gap-3">
          <Car aria-hidden="true" className="size-6 shrink-0" />
          <span className="flex-1 font-semibold">{t.energy.car}</span>
          <span className="text-sm tabular-nums">{t.energy.percent.replace("{n}", String(carLevel))}</span>
        </span>
        <span className="mt-2 block h-3 overflow-hidden rounded-full bg-secondary">
          <span
            className={`block size-full origin-left rounded-full transition duration-300 ${charging ? "bg-accent" : "bg-muted"}`}
            style={{ transform: `scaleX(${carLevel / 100})` }}
          />
        </span>
        <span id="car-state" className="mt-2 block text-sm text-muted">
          {carState}
        </span>
      </button>

      <div>
        <dl className="grid grid-cols-3 gap-2">
          <Value label={t.energy.sun} power={power.sun} t={t} />
          <Value label={t.energy.battery} power={power.battery} t={t} />
          <Value label={t.energy.gridShort} power={power.grid} t={t} />
        </dl>
        <p className="mt-2 text-xs text-muted">{t.energy.sample}</p>
      </div>
    </div>
  );
}

// Özet kutusu: aşağı ok eve güç geliyor, yukarı ok batarya doluyor demek
function Value({ label, power, t }: { label: string; power: number; t: HouseTexts }) {
  const Arrow = power > 0 ? ArrowDown : power < 0 ? ArrowUp : Minus;
  const state = power > 0 ? t.energy.giving : power < 0 ? t.energy.filling : t.energy.idle;

  return (
    <div className="rounded-button bg-bg p-2.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd>
        <span className="block font-semibold whitespace-nowrap tabular-nums">
          {Math.abs(power).toFixed(1).replace(".", t.energy.decimal)} kW
        </span>
        <span className="flex items-center gap-1 text-xs">
          <Arrow aria-hidden="true" className="size-3.5 shrink-0" />
          {state}
        </span>
      </dd>
    </div>
  );
}
