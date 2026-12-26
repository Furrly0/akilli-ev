import { SkipForward } from "lucide-react";
import { motion, useTransform } from "motion/react";
import { useEffect, useRef, type Ref } from "react";
import type { HouseTexts } from "../texts";
import { RoomPhoto } from "./RoomPhoto";
import { rooms } from "./rooms";
import { RoomSpots } from "./RoomSpots";
import { stopKeys, type Door, type Focus, type Thing, type ThingKey } from "./types";
import type { Tour } from "./useTour";

type Props = {
  t: HouseTexts;
  tour: Tour;
  selected: ThingKey | null;
  focus?: Focus; // çalışan otomasyonun geçtiği yer: kamera oraya yaklaşır
  busy: boolean; // otomasyon çalışıyor: etiketler çekilir, olan biten görünür
  onPress: (thing: Thing) => void;
  onDoor: (door: Door) => void;
  onSkip: () => void;
  ref: Ref<HTMLDivElement>;
};

// Sahne: bulunulan oda altta, çıkılan oda geçiş bitene kadar üstte durur
export function TourStage({ t, tour, selected, focus, busy, onPress, onDoor, onSkip, ref }: Props) {
  const { at, trip, progress, still } = tour;
  const view = useRef<HTMLDivElement>(null);

  // Tek sayıdan üç hareket: çıkılan oda kapıya yaklaşır ve sonda söner, yeni oda yerine oturur
  const closer = useTransform(progress, [0, 1], [1, still ? 1 : 2.2]);
  const fade = useTransform(progress, [still ? 0 : 0.5, 1], [1, 0]);
  const settle = useTransform(progress, [0, 1], [still ? 1 : 1.08, 1]);

  // Telefonda fotoğraf ekrandan geniştir: seçilen eşya, yoksa fotoğrafın ortası kadraja gelir
  const target = focus?.x ?? rooms[at].things.find((thing) => thing.key === selected)?.x;
  const opened = useRef(false);
  useEffect(() => {
    const box = view.current;
    if (!box || (target === undefined && opened.current && !trip)) return; // ayar kapanınca kadraj yerinde kalır
    const left = (box.scrollWidth * (target ?? 50)) / 100 - box.clientWidth / 2;
    box.scrollTo({ left, behavior: still || !opened.current ? "instant" : "smooth" });
    opened.current = true;
  }, [target, trip, still]);

  // Yaklaşırken bakılan nokta yerinde kalır, çevresi büyür
  const { x, y, zoom } = focus ?? { x: 0, y: 0, zoom: 1 };
  const camera = `translate(${x * (1 - zoom)}%, ${y * (1 - zoom)}%) scale(${zoom})`;

  const shown = stopKeys.filter((stop) => stop === at || stop === trip?.from);

  return (
    <div ref={ref} tabIndex={-1} role="group" aria-label={t.tour.stops[at]} className="dark-zone relative max-lg:scroll-mt-20 md:rounded-card">
      <div ref={view} className="overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] md:rounded-card">
        <div className="relative aspect-video w-[max(100%,46svh*16/9)] overflow-hidden bg-dark md:w-full">
          {shown.map((stop) => {
            const leaving = stop === trip?.from;
            return (
              <motion.div
                key={stop}
                aria-hidden={leaving}
                className={`absolute inset-0 ${leaving ? "z-10" : ""}`}
                style={leaving ? { scale: closer, opacity: fade, transformOrigin: `${trip.x}% ${trip.y}%` } : { scale: settle, opacity: 1, transformOrigin: "50% 50%" }}
              >
                <div
                  className="absolute inset-0 origin-top-left transition-transform duration-1500 ease-in-out motion-reduce:transition-none"
                  style={{ transform: camera }}
                >
                  <RoomPhoto stop={stop} alt={t.tour.alt[stop]} />
                </div>
              </motion.div>
            );
          })}
          {shown.map((stop) => (
            <RoomSpots key={stop} t={t} stop={stop} hidden={busy || trip !== null} selected={selected} onPress={onPress} onDoor={onDoor} />
          ))}
        </div>
      </div>

      {trip && (
        // Klavyede aynı işi Esc yapar; odak, birazdan kaybolacak düğmeye gitmesin
        <button
          type="button"
          tabIndex={-1}
          onClick={onSkip}
          className="absolute right-3 bottom-3 z-30 flex min-h-11 items-center gap-2 rounded-button bg-dark/80 px-4 font-semibold text-on-dark hover:bg-dark"
        >
          {t.tour.skip}
          <SkipForward aria-hidden="true" className="size-5" />
        </button>
      )}
    </div>
  );
}
