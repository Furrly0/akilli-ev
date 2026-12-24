"use client";

import { Bot, DoorOpen, Lightbulb, LockKeyhole, type LucideIcon, Thermometer } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type dayTexts from "@/content/day.json";

type Props = { t: typeof dayTexts.tr.car };

// Evin araç ekranında görünen dört durumu. Kapı ve süpürge 08.30'da halloldu, mutfak ışığı açık kaldı.
const morning = { lights: true, locked: true, warm: true, vacuum: true };
const away = { lights: false, locked: true, warm: false, vacuum: true };

// Panel dar ekranda fotoğrafın altında; çok geniş ekranda yüzdeler, ekranın fotoğraftaki yeridir
const panelBelow =
  "relative mx-3 -mt-8 grid grid-cols-2 gap-2 rounded-card bg-dark p-3 text-on-dark shadow-card md:mx-8 md:grid-cols-4";
const panelOnScreen =
  "xl:absolute xl:left-[37.9%] xl:top-[51.4%] xl:m-0 xl:h-[19%] xl:w-[48.2%] xl:grid-cols-5 xl:rounded-md xl:p-2 xl:shadow-none";

// Aracın içi: fotoğraftaki boş ekranın yerine çalışan ev paneli gelir.
// Geniş ekranda panel fotoğraftaki ekranın tam üstünde, daha dar ekranlarda altında durur.
export function CarScene({ t }: Props) {
  const [home, setHome] = useState(morning);
  const ready = !home.lights && home.locked && !home.warm && home.vacuum;

  return (
    <li className="bg-bg">
      <div className="container-site grid gap-x-6 gap-y-5 pt-20 lg:grid-cols-12 lg:items-end lg:pt-24">
        <h2 className="text-4xl font-semibold tracking-tight md:text-6xl lg:col-span-7">{t.title}</h2>
        <div className="lg:col-span-4 lg:col-start-9">
          <p className="max-w-lg text-lg text-muted">{t.text}</p>
          <p role="status" className="mt-3 font-semibold">{ready ? t.ready : t.waiting}</p>
        </div>
      </div>

      <div className="relative mx-auto max-w-[100rem] px-5 pb-20 pt-10 lg:px-6 lg:pb-28">
        <div className="relative">
          <Image
            src="/gorseller/arac-ici.webp"
            alt={t.imageAlt}
            width={1720}
            height={920}
            className="aspect-4/3 w-full rounded-card object-cover object-[62%_50%] md:aspect-1720/920 lg:rounded-frame"
          />

          <div
            role="group"
            aria-label={t.panelLabel}
            className={`dark-zone ${panelBelow} ${panelOnScreen}`}
          >
            <Tile
              icon={Lightbulb}
              label={t.lights}
              value={home.lights ? t.lightsOn : t.lightsOff}
              on={home.lights}
              glow={home.lights}
              onClick={() => setHome({ ...home, lights: !home.lights })}
            />
            <Tile
              icon={home.locked ? LockKeyhole : DoorOpen}
              label={t.door}
              value={home.locked ? t.doorLocked : t.doorOpen}
              on={home.locked}
              onClick={() => setHome({ ...home, locked: !home.locked })}
            />
            <Tile
              icon={Thermometer}
              label={t.heat}
              value={home.warm ? "21°" : "17°"}
              on={home.warm}
              onClick={() => setHome({ ...home, warm: !home.warm })}
            />
            <Tile
              icon={Bot}
              label={t.vacuum}
              value={home.vacuum ? t.vacuumOn : t.vacuumOff}
              on={home.vacuum}
              onClick={() => setHome({ ...home, vacuum: !home.vacuum })}
            />
            <button
              type="button"
              onClick={() => setHome(away)}
              className="col-span-full min-h-12 rounded-button bg-on-dark px-3 font-semibold leading-tight text-text hover:bg-secondary xl:col-span-1"
            >
              {t.leave}
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

type TileProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  on: boolean;
  glow?: boolean; // Amber yalnız yanan ışık içindir
  onClick: () => void;
};

const tileBase =
  "flex min-h-20 flex-col justify-between rounded-button p-3 text-left transition-colors xl:min-h-0 xl:p-2.5";
const tileOn = "bg-primary hover:bg-primary-hover";
const tileOff = "bg-on-dark/10 hover:bg-on-dark/20";

// Paneldeki tek kutu: dokununca durumu değişir
function Tile({ icon: Icon, label, value, on, glow = false, onClick }: TileProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`${tileBase} ${on ? tileOn : tileOff}`}
    >
      <Icon aria-hidden="true" className={`size-5 ${glow ? "text-accent" : ""}`} />
      <span className="leading-tight">
        <span className="block text-sm">{label}</span>
        <span className="block font-semibold">{value}</span>
      </span>
    </button>
  );
}
