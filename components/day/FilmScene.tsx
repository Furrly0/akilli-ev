"use client";

import { Blinds, Check, Clapperboard, LampFloor } from "lucide-react";
import { useState } from "react";
import { Scene, type SharedProps } from "@/components/day/Scene";
import { TwoStatePhoto } from "@/components/day/TwoStatePhoto";
import { StatusCard } from "@/components/StatusCard";
import type dayTexts from "@/content/day.json";

type Props = { t: typeof dayTexts.tr.film; shared: SharedProps };

const buttonBase =
  "col-span-full flex min-h-12 items-center justify-center gap-2 rounded-button border border-on-dark px-4 font-semibold transition-colors";
const buttonOn = "bg-primary text-on-primary hover:bg-primary-hover";
const buttonOff = "bg-on-dark text-text hover:bg-secondary";

// 21.00: "Film modu" düğmesi perdeyi kapatır, ışığı kısar. Fotoğraf ve kartlar birlikte değişir.
export function FilmScene({ t, shared }: Props) {
  const [film, setFilm] = useState(false);
  const Icon = film ? Check : Clapperboard;

  return (
    <Scene
      {...shared}
      hour="21:00"
      tone="night"
      layout="wide"
      title={t.title}
      text={t.text}
      media={
        <TwoStatePhoto
          first={{ src: "/gorseller/film-once.webp", alt: t.beforeAlt }}
          second={{ src: "/gorseller/gun-2100.webp", alt: t.filmAlt }}
          showSecond={film}
        />
      }
      jobs={[
        { icon: Blinds, text: t.blinds },
        { icon: LampFloor, text: t.lights },
      ]}
    >
      <StatusCard
        icon={LampFloor}
        label={t.lightsLabel}
        value={film ? t.lightsFilm : t.lightsBefore}
        level={film ? 15 : 60}
      />
      <StatusCard
        icon={Blinds}
        label={t.blindsLabel}
        value={film ? t.blindsFilm : t.blindsBefore}
        level={film ? 0 : 50}
      />
      <button
        type="button"
        aria-pressed={film}
        onClick={() => setFilm(!film)}
        className={`${buttonBase} ${film ? buttonOn : buttonOff}`}
      >
        <Icon aria-hidden="true" className="size-5" />
        {t.button}
      </button>
    </Scene>
  );
}
