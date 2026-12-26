"use client";

import { BatteryCharging, BatteryMedium, Car, Cloud, Microwave, Sun, Unplug, UtilityPole } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { useHouse } from "../HouseProvider";
import { Spot } from "../Spot";
import type { HouseTexts } from "../texts";
import { Flow, type Point } from "./Flow";
import { getPower, type Power } from "./power";

// Kabloların 1074x756'lık fotoğraftaki yolları. Hepsi evin sağ ön kolonunda buluşur.
const paths: Record<"sun" | "home" | "battery" | "grid" | "car", Point[]> = {
  sun: [[640, 88], [922, 88], [922, 330]],
  home: [[922, 330], [905, 386], [716, 372], [716, 405]],
  battery: [[922, 330], [990, 335]],
  grid: [[1028, 590], [934, 590], [922, 330]],
  car: [[922, 330], [908, 625], [1000, 680]],
};

// Bulut kendi genişliğinin yüzdesi kadar kayar: gökyüzünde ya da panellerin önünde
const cloudAside = "20%";
const cloudOnPanels = "325%";

export function EnergyLayer({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const photo = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const [refused, setRefused] = useState(0); // kesintide fırına ya da arabaya kaç kez dokunuldu
  const power = getPower(house);
  const charging = power.battery < 0;

  // Güneş 7'de solda doğar, öğlen en yüksektedir, 20'de sağda batar
  const day = (house.hour - 7) / 13;
  const sunUp = day > 0 && day < 1;

  // Fırın ve araba şebeke ister; kesintide dokunulunca açıklama kendini gösterir
  function pressBig(part: { oven?: boolean; car?: boolean }) {
    if (house.grid) change(part);
    else setRefused(refused + 1);
  }

  // Bulut bırakıldığı yerde panellerin önündeyse üretim düşer
  function dropCloud(cloud: HTMLElement) {
    const box = photo.current!.getBoundingClientRect();
    const { left, width } = cloud.getBoundingClientRect();
    const middle = (left + width / 2 - box.left) / box.width;
    change({ cloud: middle > 0.3 && middle < 0.88 });
    setTimeout(() => (dragged.current = false)); // sürüklemenin sonundaki tıklama sayılmasın
  }

  return (
    <motion.div
      ref={photo}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0"
    >
      <svg viewBox="0 0 1074 756" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <Flow points={paths.grid} power={power.grid} />
        <Flow points={paths.car} power={power.car} />
        <Flow points={paths.home} power={power.home} />
        <Flow key={charging ? "in" : "out"} points={charging ? paths.battery : paths.battery.toReversed()} power={Math.abs(power.battery)} />
        <Flow points={paths.sun} power={power.sun} />
      </svg>

      {/* Güneş yayda ilerler; kapsayıcı fotoğraf kadar olduğu için yüzdeler fotoğrafa göredir */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition duration-200"
        style={{
          transform: `translate(${8 + day * 88}%, ${11.5 - 7 * Math.sin(Math.PI * day)}%)`,
          opacity: sunUp ? 1 : 0,
        }}
      >
        <span className="absolute grid size-6 -translate-1/2 place-items-center rounded-full bg-accent text-dark md:size-10">
          <Sun className="size-4 md:size-6" />
        </span>
      </div>

      <Mark x={990} y={335} on={power.battery !== 0}>
        {charging ? <BatteryCharging className="size-3.5 md:size-5" /> : <BatteryMedium className="size-3.5 md:size-5" />}
      </Mark>
      <Mark x={1028} y={575} on={power.grid > 0} broken={!house.grid}>
        {house.grid ? <UtilityPole className="size-3.5 md:size-5" /> : <Unplug className="size-3.5 md:size-5" />}
      </Mark>

      {/* Bulut: sürüklenir ya da tek dokunuşla panelin önüne gidip gelir */}
      <motion.button
        type="button"
        role="switch"
        aria-checked={house.cloud}
        aria-label={t.energy.cloud}
        drag="x"
        dragConstraints={photo}
        dragElastic={0}
        dragMomentum={false}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={(event) => dropCloud((event.target as HTMLElement).closest("button")!)}
        onClick={() => !dragged.current && change({ cloud: !house.cloud })}
        initial={false}
        animate={{ x: house.cloud ? cloudOnPanels : cloudAside }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="absolute top-[2%] left-0 grid h-11 w-[16%] cursor-grab place-items-center rounded-full active:cursor-grabbing md:h-20"
      >
        <Cloud aria-hidden="true" strokeWidth={1} className="size-12 fill-surface text-muted md:size-24" />
      </motion.button>

      <Spot
        x={822}
        y={418}
        icon={Microwave}
        label={t.energy.oven}
        on={house.oven && house.grid}
        onPress={() => pressBig({ oven: !house.oven })}
      />
      {/* Araba yoldaysa otoparkta dokunulacak bir şey yok */}
      {house.carOut !== house.myCar && (
        <Spot
          x={1000}
          y={680}
          icon={Car}
          label={t.energy.car}
          on={house.car && house.grid}
          onPress={() => pressBig({ car: !house.car })}
        />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[90%] right-[14%] -translate-y-1/2 rounded-full bg-dark px-2 py-0.5 text-xs font-semibold text-on-dark"
      >
        {t.energy.parking}
      </span>

      {/* O anda evde ne olduğunu tek cümleyle söyler */}
      <div role="status" className="pointer-events-none absolute bottom-2 left-2 max-w-[62%] md:bottom-4 md:left-4">
        <motion.p
          key={refused}
          initial={refused > 0 ? { scale: 1.08 } : false}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
          className="rounded-button bg-dark px-3 py-1.5 text-xs font-semibold text-on-dark md:text-sm"
        >
          {t.energy.story[getStory(power, house.grid)]}
        </motion.p>
      </div>
    </motion.div>
  );
}

function getStory(power: Power, grid: boolean) {
  if (!grid) return "outage";
  if (power.slowed) return "slowed";
  if (power.battery <= 0) return "sun";
  return power.grid > 0 ? "grid" : "battery";
}

// Dokunulmayan küçük işaret: batarya ve şebeke
type MarkProps = { x: number; y: number; on: boolean; broken?: boolean; children: ReactNode };

function Mark({ x, y, on, broken = false, children }: MarkProps) {
  const color = broken ? "bg-error text-on-dark" : on ? "bg-accent text-dark" : "bg-dark text-on-dark";
  return (
    <span
      aria-hidden="true"
      style={{ left: `${(x / 1074) * 100}%`, top: `${(y / 756) * 100}%` }}
      className={`pointer-events-none absolute grid size-6 -translate-1/2 place-items-center rounded-small shadow-card transition-colors duration-300 md:size-9 ${color}`}
    >
      {children}
    </span>
  );
}
