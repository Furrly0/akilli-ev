"use client";

import { useHouse } from "../HouseProvider";
import { Slider } from "../Slider";
import type { HouseTexts } from "../texts";
import { deviceLamps, type DeviceKey } from "./devices";
import { IndoorPanel } from "./panels/IndoorPanel";
import { OvenPanel } from "./panels/OvenPanel";
import { RobotPanel } from "./panels/RobotPanel";
import { SpeakerPanel } from "./panels/SpeakerPanel";
import { TvPanel } from "./panels/TvPanel";
import { WasherPanel } from "./panels/WasherPanel";

// Seçilen eşyanın ayarları
export function DevicePanel({ t, device }: { t: HouseTexts; device: DeviceKey }) {
  const { house, change, setLamp } = useHouse();
  const percent = (value: number) => t.light.percent.replace("{n}", String(value));

  const lamp = deviceLamps[device];
  if (lamp) {
    const level = house.lamps[lamp];
    return <Slider label={t.light.level} value={level} valueText={percent(level)} onChange={(value) => setLamp(lamp, value)} />;
  }

  switch (device) {
    case "vacuum":
    case "mower":
      return <RobotPanel t={t} robot={device} />;
    case "tv":
      return <TvPanel t={t} />;
    case "speaker":
      return <SpeakerPanel t={t} />;
    case "indoor":
      return <IndoorPanel t={t} />;
    case "oven":
      return <OvenPanel t={t} />;
    case "washer":
      return <WasherPanel t={t} />;
    case "curtain":
      return (
        <Slider
          label={t.devices.status.closed}
          value={house.curtainGoal}
          valueText={percent(house.curtainGoal)}
          onChange={(value) => change({ curtainGoal: value })}
        />
      );
    default: // termostat
      return (
        <Slider
          label={t.summary.heat}
          min={16}
          max={26}
          value={house.heat}
          valueText={`${house.heat}°`}
          onChange={(value) => change({ heat: value })}
        />
      );
  }
}
