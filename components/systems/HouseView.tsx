import { Lightbulb, LightbulbOff } from "lucide-react";
import Image from "next/image";
import { roomKeys, type Home, type Room, type RoomKey } from "./home";
import type { PanelTexts } from "./texts";

// Görselin üstüne çizilen alanlar. Sayılar, görselin çekildiği 1344x756 karedeki noktalardır.
// inside: odanın içi, windows: yan cephedeki pencereleri, blind: perde kapanınca örtülen cam,
// button: odanın üstündeki düğmenin yeri
const shapes: Record<RoomKey, { inside: string; windows: string; blind: string; button: string }> = {
  bedroom: {
    inside: "M727 172 1106 140V381L727 379Z",
    windows: "M1144 252 1157 255V308L1144 306Z M1206 272 1221 276V319L1206 316Z",
    blind: "M1144 252 1157 255V308L1144 306Z M1206 272 1221 276V319L1206 316Z",
    button: "left-[30.4%] top-[16.2%] h-[33.2%] w-[48.6%]",
  },
  living: {
    inside: "M531 397 848 401V620L531 588Z",
    windows: "",
    blind: "M563 469 660 462V505L630 509 563 519Z",
    button: "left-[5.3%] top-[52.4%] h-[30%] w-[40%]",
  },
  kitchen: {
    inside: "M848 401 1106 402V646L848 620Z",
    windows: "M1144 431 1157 430V549L1144 553Z M1200 421 1220 418V575L1200 588Z",
    blind: "M1144 431 1157 430V549L1144 553Z",
    button: "left-[46.5%] top-[52.4%] h-[36%] w-[32.5%]",
  },
};

// Odanın üstündeki karanlık: ışık açıkken parlaklık arttıkça azalır
function shadow(room: Room, dark: boolean) {
  if (!room.light) return dark ? 0.82 : 0.6;
  return (100 - room.level) / 200;
}

type Props = { t: PanelTexts; home: Home; selected: RoomKey; onSelect: (room: RoomKey) => void };

export function HouseView({ t, home, selected, onSelect }: Props) {
  // Akşam karanlığı: bütün kareyi kaplar, odaların yerini boş bırakır
  const outside = `M490 70H1270V700H490Z ${roomKeys.map((key) => shapes[key].inside + shapes[key].windows).join(" ")}`;

  return (
    <div className="relative overflow-hidden rounded-frame">
      <Image
        src="/gorseller/sistem-panel-ev.webp"
        alt={t.houseAlt}
        width={1560}
        height={1260}
        className="h-auto w-full"
      />

      <svg viewBox="490 70 780 630" className="absolute inset-0 size-full" aria-hidden="true">
        <path
          d={outside}
          fillRule="evenodd"
          className={`fill-dark transition-opacity duration-700 ${home.dark ? "opacity-80" : "opacity-0"}`}
        />
        {roomKeys.map((key) => {
          const room = home.rooms[key];
          const { inside, windows, blind } = shapes[key];
          const area = `${inside} ${windows}`;
          return (
            <g key={key}>
              <path
                d={blind}
                className={`fill-bg transition-opacity duration-700 ${room.blind ? "opacity-0" : "opacity-85"}`}
              />
              {/* Lambanın sıcak ışığı */}
              <path
                d={area}
                className="fill-accent mix-blend-soft-light transition-opacity duration-500"
                style={{ opacity: room.light && home.dark ? 0.7 : 0 }}
              />
              <path
                d={area}
                className="fill-dark transition-opacity duration-500"
                style={{ opacity: shadow(room, home.dark) }}
              />
              {/* Seçili odanın çerçevesi */}
              {key === selected && <path d={inside} className="fill-none stroke-surface stroke-3" />}
            </g>
          );
        })}
      </svg>

      {/* Odaya dokununca sağdaki sekme de o odaya geçer */}
      {roomKeys.map((key) => {
        const room = home.rooms[key];
        const Icon = room.light ? Lightbulb : LightbulbOff;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={key === selected}
            aria-label={`${t.rooms[key]}: ${t.light} ${room.light ? t.on : t.off}, ${room.heat}°`}
            onClick={() => onSelect(key)}
            className={`absolute flex items-start rounded-button p-2 focus-visible:-outline-offset-4 sm:p-2.5 ${shapes[key].button}`}
          >
            <span className="flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-text sm:text-sm">
              <Icon aria-hidden="true" className={`size-4 rounded-full ${room.light ? "bg-accent" : ""}`} />
              <span className="hidden sm:inline">{t.rooms[key]}</span>
              {room.heat}°
            </span>
          </button>
        );
      })}
    </div>
  );
}
