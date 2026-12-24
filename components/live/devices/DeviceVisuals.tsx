"use client";

import { IndoorCameras } from "./visuals/IndoorCameras";
import { OvenGlow } from "./visuals/OvenGlow";
import { Robots } from "./visuals/Robots";
import { SpeakerWaves } from "./visuals/SpeakerWaves";
import { Television } from "./visuals/Television";
import { Washer } from "./visuals/Washer";

// Eşyaların evdeki hareketi: hepsi fotoğrafla aynı ölçüde (1074x756) tek çizimin içinde.
// daylight: 0 akşam, 1 gündüz; akşam oda karanlıksa eşya da kararır.
export function DeviceVisuals({ daylight }: { daylight: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1074 756" className="pointer-events-none absolute inset-0 size-full">
      <Television daylight={daylight} />
      <OvenGlow daylight={daylight} />
      <Washer daylight={daylight} />
      <SpeakerWaves daylight={daylight} />
      <IndoorCameras daylight={daylight} />
      <Robots daylight={daylight} />
    </svg>
  );
}
