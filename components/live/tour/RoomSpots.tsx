import { ArrowRight } from "lucide-react";
import { useHouse } from "../HouseProvider";
import type { HouseTexts } from "../texts";
import { rooms } from "./rooms";
import { readThing } from "./things";
import type { Door, StopKey, Thing, ThingKey } from "./types";

// Simge hep eşyanın üstünde durur; adı sağa yazılır. Buradakilerin adı sola yazılır:
// böylece etiketler birbirine ve fotoğrafın kenarına değmez.
const nameOnLeft: Record<StopKey, (ThingKey | StopKey)[]> = {
  hall: ["hallLamp", "carport", "bedroom"],
  living: ["livingLamp", "tv", "speaker", "bedroom", "kitchen"],
  kitchen: ["kitchenLamp", "radiator"],
  study: ["studyLamp", "monitor"],
  utility: ["battery", "hall"],
  bedroom: ["bedroomLamp", "bedside", "radiator", "bath", "kids"],
  kids: ["kidsLamp", "kidsNight", "lullaby"],
  bath: ["bathLamp", "shower", "bedroom"],
  garden: ["gardenLamp", "mower"],
  carport: [],
};

type Props = {
  t: HouseTexts;
  stop: StopKey;
  hidden: boolean; // geçişte ve otomasyon çalışırken etiketler söner, basılamaz
  selected: ThingKey | null;
  onPress: (thing: Thing) => void;
  onDoor: (door: Door) => void;
};

// Fotoğrafın üstündeki düğmeler: eşyalar koyu, kapılar açık zeminli
export function RoomSpots({ t, stop, hidden, selected, onPress, onDoor }: Props) {
  const { house } = useHouse();
  const { things, doors } = rooms[stop];

  // 44 px'lik düğmenin ucu (simgenin ortası) tam noktaya gelir
  const place = (key: ThingKey | StopKey) =>
    `group absolute flex min-h-11 -translate-y-1/2 items-center p-1 whitespace-nowrap ${
      nameOnLeft[stop].includes(key) ? "translate-x-[calc(-100%+1.375rem)]" : "-translate-x-5.5"
    }`;

  return (
    <div inert={hidden} className={`absolute inset-0 z-20 transition-opacity duration-250 ${hidden ? "opacity-0" : "opacity-100"}`}>
      {things.map((thing) => {
        const { key, x, y, Icon, control } = thing;
        const { on, status, press } = readThing(control, house, t);
        const { name } = t.tour.things[key];
        return (
          <button
            key={key}
            type="button"
            role={press ? "switch" : undefined}
            aria-checked={press ? on : undefined}
            aria-label={press ? name : `${name}: ${status}`}
            onClick={() => onPress(thing)}
            className={`${place(key)} rounded-full`}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <span
              className={`flex items-center rounded-full bg-dark/80 p-0.5 text-sm font-semibold text-on-dark transition group-hover:bg-dark group-active:scale-95 ${
                nameOnLeft[stop].includes(key) ? "flex-row-reverse" : ""
              } ${key === selected ? "ring-2 ring-on-dark" : ""}`}
            >
              <span className={`grid size-8 shrink-0 place-items-center rounded-full transition-colors ${on ? "bg-accent text-text" : ""}`}>
                <Icon aria-hidden="true" className="size-4.5" />
              </span>
              <span className="px-2 max-md:hidden">{name}</span>
            </span>
          </button>
        );
      })}

      {doors.map((door) => (
        <button
          key={door.to}
          type="button"
          aria-label={t.tour.goTo.replace("{room}", t.tour.stops[door.to])}
          onClick={() => onDoor(door)}
          className={`${place(door.to)} rounded-full`}
          style={{ left: `${door.x}%`, top: `${door.y}%` }}
        >
          <span className="flex h-9 items-center gap-1.5 rounded-full bg-surface pr-2.5 pl-3.5 text-sm font-semibold text-text shadow-card transition group-hover:bg-secondary group-active:scale-95">
            {t.tour.stops[door.to]}
            <ArrowRight aria-hidden="true" className="size-4.5" />
          </span>
        </button>
      ))}
    </div>
  );
}
