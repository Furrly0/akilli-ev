import { Lightbulb, LightbulbOff } from "lucide-react";
import Image from "next/image";
import { roomKeys, type Home, type Room, type RoomKey } from "./home";
import type { PanelTexts } from "./texts";

// Görselin üstüne çizilen alanlar. Sayılar, evin 1344x756 piksellik asıl görselindeki noktalardır.
// inside: odanın içi, glass: perdenin örttüğü camlar, button: odanın üstündeki düğmenin yeri
const shapes: Record<RoomKey, { inside: string; glass: string; button: string }> = {
  bedroom: {
    inside: "M678 147 1184 103 1170 373 678 343Z",
    glass:
      "M722 206H752V262L741 282V300L750 318H722Z M642 209 667 207V294H642Z M1251 182 1268 184 1265 281 1247 284Z M1294 195 1307 198 1302 278 1289 279Z",
    button: "left-[28.9%] top-[19.5%] h-[26%] w-[52.5%]",
  },
  living: {
    inside: "M490 349 940 384 936 503V583L504 499 490 487Z",
    glass: "M588 357 692 365V412L642 421 588 431Z",
    button: "left-[8.8%] top-[46.6%] h-[25%] w-[47.5%]",
  },
  kitchen: {
    inside: "M940 384 1168 401 1156 627 936 583V503Z",
    glass: "M1232 418 1249 411 1243 521 1225 533Z M1280 388 1295 381 1289 512 1271 531Z",
    button: "left-[56.8%] top-[51%] h-[28.5%] w-[23%]",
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
  const outside = `M408 0H1344V756H408Z ${roomKeys.map((key) => shapes[key].inside + shapes[key].glass).join(" ")}`;

  return (
    <div className="relative overflow-hidden rounded-frame">
      <Image
        src="/gorseller/sistem-panel-ev.webp"
        alt={t.houseAlt}
        width={1560}
        height={1260}
        className="h-auto w-full"
      />

      <svg viewBox="408 0 936 756" className="absolute inset-0 size-full" aria-hidden="true">
        <path
          d={outside}
          fillRule="evenodd"
          className={`fill-dark transition-opacity duration-700 ${home.dark ? "opacity-80" : "opacity-0"}`}
        />
        {roomKeys.map((key) => {
          const room = home.rooms[key];
          const { inside, glass } = shapes[key];
          const area = `${inside} ${glass}`;
          return (
            <g key={key}>
              <path
                d={glass}
                className={`fill-bg transition-opacity duration-700 ${room.blind ? "opacity-0" : "opacity-85"}`}
              />
              {/* Lambanın sıcak ışığı */}
              <path
                d={area}
                className="fill-accent mix-blend-soft-light transition-opacity duration-500"
                style={{ opacity: room.light && home.dark ? 0.45 : 0 }}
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
