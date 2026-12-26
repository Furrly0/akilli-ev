"use client";

import { BellOff, BellRing, Lock, LockOpen } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/systems/Switch";
import { DevicePanel } from "../devices/DevicePanel";
import { IndoorPanel } from "../devices/panels/IndoorPanel";
import { DoorScene } from "../devices/visuals/DoorScene";
import { useHouse } from "../HouseProvider";
import { UnlockConfirm } from "../security/UnlockConfirm";
import { Slider } from "../Slider";
import type { LampKey, ToggleKey } from "../state";
import type { HouseTexts } from "../texts";
import { coloredLamps } from "./photos";
import { readThing } from "./things";
import type { Control } from "./types";

const mainButton =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-primary px-4 font-semibold text-on-primary hover:bg-primary-hover";

// Seçilen eşyanın ayarı: türüne göre sürgü, anahtar ya da düğme
export function ThingPanel({ t, control }: { t: HouseTexts; control: Control }) {
  const { house, change } = useHouse();

  // Evin izin vermediği an ayar yerine nedeni yazar: yoldaki araba şarj olmaz, kaçak varken su akmaz
  const key = control.kind === "toggle" ? control.toggle : control.kind === "device" ? control.device : null;
  const reason =
    key === "car" && house.carOut === house.myCar ? t.tour.cars.away.replace("{car}", t.tour.cars[house.myCar])
    : (key === "shower" || key === "washer") && house.leak ? t.tour.status.leak
    : null;
  if (reason) return <p className="rounded-button bg-bg p-4 font-semibold">{reason}</p>;

  switch (control.kind) {
    case "lamp":
      return <LampControl t={t} lamp={control.lamp} />;
    case "device":
      if (control.device === "curtain") return <DevicePanel t={t} device="curtain" />;
      return (
        <div className="rounded-button bg-bg p-3">
          {/* Holdeki kamera girişe bakar */}
          {control.device === "indoor" ? <IndoorPanel t={t} first="entry" /> : <DevicePanel t={t} device={control.device} />}
        </div>
      );
    case "toggle":
      return <ToggleControl t={t} toggle={control.toggle} />;
    case "heat":
      return (
        <Slider
          label={t.summary.heat}
          min={16}
          max={26}
          value={house.heat}
          valueText={`${house.heat}°`}
          onChange={(heat) => change({ heat })}
        />
      );
    case "lock":
      return <LockControl t={t} />;
    case "bell":
      return <BellControl t={t} />;
  }
}

function LampControl({ t, lamp }: { t: HouseTexts; lamp: LampKey }) {
  const { house, change, setLamp } = useHouse();
  const level = house.lamps[lamp];
  const colored = coloredLamps.includes(lamp);
  const colorName = house.cool < 34 ? t.light.warm : house.cool < 67 ? t.light.natural : t.light.cold;

  return (
    <div className="grid gap-3">
      <Slider
        label={t.light.level}
        value={level}
        valueText={t.light.percent.replace("{n}", String(level))}
        onChange={(value) => setLamp(lamp, value)}
      />
      {colored && (
        <Slider label={t.light.color} value={house.cool} valueText={colorName} onChange={(cool) => change({ cool })} />
      )}
    </div>
  );
}

function ToggleControl({ t, toggle }: { t: HouseTexts; toggle: ToggleKey }) {
  const { house, change } = useHouse();
  const { status } = readThing({ kind: "toggle", toggle }, house, t);

  return (
    <div className="rounded-button bg-bg px-4 py-1">
      <Switch label={t.tour.toggles[toggle]} on={house[toggle]} stateText={status} onChange={(next) => change({ [toggle]: next })} />
    </div>
  );
}

// Kilitlemek tek dokunuş, açmak ikinci bir onay ister
function LockControl({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const [asking, setAsking] = useState(false);
  const Icon = house.locked ? LockOpen : Lock;

  return (
    <div className="grid gap-3">
      <button
        type="button"
        onClick={() => (house.locked ? setAsking(true) : change({ locked: true }))}
        className={mainButton}
      >
        <Icon aria-hidden="true" className="size-5" />
        {house.locked ? t.tour.unlockDoor : t.tour.lockDoor}
      </button>
      {asking && house.locked && (
        // Esc yalnız bu soruyu kapatır, kilidin ayarı açık kalır
        <div
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            setAsking(false);
          }}
        >
          <UnlockConfirm t={t} onClose={() => setAsking(false)} />
        </div>
      )}
    </div>
  );
}

function BellControl({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const Icon = house.bell ? BellOff : BellRing;

  return (
    <div className="grid gap-3">
      {house.bell && (
        <div className="overflow-hidden rounded-button">
          <DoorScene className="block w-full" />
        </div>
      )}
      <button type="button" onClick={() => change({ bell: !house.bell })} className={mainButton}>
        <Icon aria-hidden="true" className="size-5" />
        {house.bell ? t.tour.stopBell : t.tour.ring}
      </button>
    </div>
  );
}
