import { Clapperboard, Cloud, CloudOff, DoorOpen, HouseWifi, Lock, LockOpen, MoonStar, Router, Sunset, X } from "lucide-react";
import { motion } from "motion/react";
import { useHouse } from "../live/HouseProvider";
import type { Device, RuleTexts, Run, When } from "./rules";

// Yerler 1074x756'lık ev fotoğrafına göredir
type Place = { x: number; y: number };
const cloud: Place = { x: 75, y: 70 };
const hub: Place = { x: 716, y: 413 }; // duvardaki panel: kurallar burada durur
const middle: Place = { x: (cloud.x + hub.x) / 2, y: (cloud.y + hub.y) / 2 };
const places: Record<Device, Place> = {
  living: { x: 420, y: 400 },
  garden: { x: 530, y: 632 },
  pool: { x: 135, y: 455 },
  curtain: { x: 371, y: 392 },
  door: { x: 1005, y: 455 },
};
const doorShape = "M1004 384 L1030 375 L1026 512 L996 540 Z";

// Tetikleyicinin işareti: nerede belirir, hangi yöne kayar
const signs: Record<When, Place & { Icon: typeof Sunset; from: number }> = {
  sunset: { Icon: Sunset, x: 100, y: 235, from: -60 },
  leave: { Icon: DoorOpen, x: 985, y: 610, from: -30 },
  movie: { Icon: Clapperboard, x: 490, y: 400, from: 20 },
  bed: { Icon: MoonStar, x: 100, y: 205, from: 60 },
};

const percent = ({ x, y }: Place) => ({ left: `${(x / 1074) * 100}%`, top: `${(y / 756) * 100}%` });
const ease = [0.22, 1, 0.36, 1] as const;

type Props = { t: RuleTexts; run: Run | null; online: boolean; showDoor: boolean };

export function RuleLayer({ t, run, online, showDoor }: Props) {
  const { house } = useHouse();
  const triggered = run?.step === "trigger";
  const target = run && !triggered ? places[run.rule.device] : null;
  const sign = run && triggered ? signs[run.rule.when] : null;
  const CloudIcon = online ? Cloud : CloudOff;
  const LockIcon = house.locked ? Lock : LockOpen;

  // İnternet kesilince çizginin iki yarısı kendi ucuna doğru çekilir, ortası açılır
  const half = (from: Place) => ({
    x1: from.x,
    y1: from.y,
    x2: middle.x,
    y2: middle.y,
    vectorEffect: "non-scaling-stroke" as const,
    strokeDasharray: "7 6",
    className: `stroke-on-dark stroke-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${online ? "opacity-80" : "opacity-35"}`,
    style: { transformOrigin: `${from.x}px ${from.y}px`, transform: online ? "none" : "scale(0.72)" },
  });

  return (
    <div className="pointer-events-none absolute inset-0">
      <svg aria-hidden="true" viewBox="0 0 1074 756" className="absolute inset-0 size-full">
        <line {...half(cloud)} />
        <line {...half(hub)} />
        {/* Kilitlenen kapı 900 ms'de aydınlanır */}
        {showDoor && (
          <path
            d={doorShape}
            className={`fill-accent stroke-accent stroke-3 transition-opacity ${house.locked ? "opacity-60 duration-900" : "opacity-0 duration-300"}`}
          />
        )}
        {/* Merkezden cihaza giden komut: internete uğramaz */}
        {run && target && (
          <motion.g key={run.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <line
              x1={hub.x}
              y1={hub.y}
              x2={target.x}
              y2={target.y}
              vectorEffect="non-scaling-stroke"
              className="stroke-accent stroke-3"
            />
          </motion.g>
        )}
      </svg>

      <span
        aria-hidden="true"
        style={percent(middle)}
        className={`absolute grid size-7 -translate-1/2 place-items-center rounded-full bg-error text-on-primary transition duration-300 ${online ? "scale-50 opacity-0" : ""}`}
      >
        <X className="size-4" />
      </span>

      <span
        className={`absolute top-[4%] left-[2%] flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold transition duration-300 ${
          online ? "bg-surface text-text" : "bg-dark text-on-dark"
        }`}
      >
        <CloudIcon aria-hidden="true" className={`size-5 transition-opacity duration-300 ${online ? "" : "opacity-50"}`} />
        {online ? t.cloud : t.noInternet}
      </span>

      <span
        aria-hidden="true"
        style={percent(hub)}
        className="absolute grid size-8 -translate-1/2 place-items-center rounded-full bg-primary text-on-primary ring-2 ring-on-dark"
      >
        <Router className="size-4" />
      </span>

      {showDoor && (
        <span
          aria-hidden="true"
          style={percent(places.door)}
          className={`absolute grid size-8 -translate-1/2 place-items-center rounded-full transition-colors duration-300 ${
            house.locked ? "bg-accent text-dark" : "bg-dark/70 text-on-dark ring-2 ring-on-dark"
          }`}
        >
          <LockIcon className="size-4" />
        </span>
      )}

      {/* Değişen yerde halka: bir kez açılır, sonra ince çizgi olarak kalır */}
      {run && target && (
        <span key={run.id} aria-hidden="true" className="absolute" style={percent(target)}>
          <span className="absolute size-11 -translate-1/2 rounded-full border-2 border-on-dark lg:size-14" />
          <motion.span
            className="absolute -top-5.5 -left-5.5 size-11 rounded-full border-4 border-on-dark lg:-top-7 lg:-left-7 lg:size-14"
            initial={{ scale: 0.6, opacity: 1 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.9, ease }}
          />
        </span>
      )}

      {run && sign && (
        <span key={run.id} aria-hidden="true" className="absolute" style={percent(sign)}>
          <motion.span
            className="absolute -top-6 -left-6 grid size-12 place-items-center rounded-full bg-surface text-text shadow-card"
            initial={{ y: sign.from, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease }}
          >
            <sign.Icon className="size-6" />
          </motion.span>
        </span>
      )}

      {/* İnternet kesikken çalışan kuralın rozeti, merkezin hemen üstünde */}
      {run?.offline && !online && !triggered && (
        <span aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-full pb-6" style={percent(hub)}>
          <motion.span
            key={run.id}
            className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-on-primary ring-2 ring-on-dark lg:text-base"
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease }}
          >
            <HouseWifi aria-hidden="true" className="size-5" />
            {t.local}
          </motion.span>
        </span>
      )}
    </div>
  );
}
