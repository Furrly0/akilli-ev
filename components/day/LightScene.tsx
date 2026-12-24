"use client";

import { Lightbulb, LightbulbOff, Radar, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { TwoStatePhoto } from "@/components/day/TwoStatePhoto";
import { type Plan, useLightOnView } from "@/components/day/useLightOnView";
import { StatusCard } from "@/components/StatusCard";
import type dayTexts from "@/content/day.json";

type Props = { t: typeof dayTexts.tr.light };

const plan: Plan = {
  fading: { next: "dark", after: 800 },
  dark: { next: "sensed", after: 1000 },
  sensed: { next: "lit", after: 900 },
};

// Kartlar fotoğrafın altında durur; çok geniş ekranda fotoğraftaki boş duvara, sensörün altına geçer
const cardsBelow = "relative -mt-5 grid max-w-md grid-cols-2 gap-3 sm:ml-auto sm:mr-4 lg:-mt-7 lg:mr-8";
const cardsOnWall =
  "xl:absolute xl:bottom-5 xl:left-5 xl:m-0 xl:w-72 xl:grid-cols-1 xl:gap-2 xl:rounded-card xl:bg-dark xl:p-2";

// Hareket sensörü: ev sahibi içeri girer, sensör onu görür, koridorun ışığı yanar.
export function LightScene({ t }: Props) {
  const { photo, step, started, replay } = useLightOnView(plan);
  const lit = step === "lit";
  const moving = lit || step === "sensed";
  const lightValue = lit ? t.lightOn : t.lightOff;

  return (
    <li className="dark-zone bg-dark text-on-dark">
      <div className="container-site py-20 lg:py-24">
        <div className="grid gap-x-6 gap-y-5 lg:grid-cols-12 lg:items-end">
          <h2 className="text-4xl font-semibold tracking-tight md:text-6xl lg:col-span-7">{t.title}</h2>
          <div className="max-w-lg text-lg text-secondary lg:col-span-4 lg:col-start-9">
            <p>{t.text}</p>
            <p className="mt-3 font-semibold text-on-dark">{t.privacy}</p>
          </div>
        </div>

        <div className="relative mt-10">
          <TwoStatePhoto
            ref={photo}
            first={{ src: "/gorseller/koridor-karanlik.webp", alt: t.darkAlt }}
            second={{ src: "/gorseller/koridor-aydinlik.webp", alt: t.litAlt }}
            showSecond={lit}
          >
            {/* Halka: yüzdeler sensörün fotoğraftaki yeridir */}
            {step === "sensed" && (
              <motion.span
                aria-hidden="true"
                className="absolute left-[9.95%] top-[22.7%] aspect-square w-[13.5%] rounded-full border-4 border-accent"
                initial={{ scale: 1, opacity: 1 }}
                animate={{ scale: 1.7, opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            )}
          </TwoStatePhoto>

          <div className={`${cardsBelow} ${cardsOnWall}`}>
            <StatusCard
              icon={Radar}
              label={t.sensorLabel}
              value={moving ? t.sensorOn : t.sensorOff}
              level={moving ? 100 : 0}
            />
            <StatusCard
              icon={lit ? Lightbulb : LightbulbOff}
              label={t.lightLabel}
              value={lightValue}
              level={lit ? 70 : 0}
            />
            <button
              type="button"
              onClick={replay}
              className="col-span-full flex min-h-12 items-center justify-center gap-2 rounded-button bg-on-dark px-4 font-semibold text-text hover:bg-secondary"
            >
              <RotateCcw aria-hidden="true" className="size-5" />
              {t.again}
            </button>
          </div>

          {/* Ekran okuyucu için: sayfa açılırken boş, ışık değişince dolu */}
          <p role="status" className="sr-only">
            {started && `${t.lightLabel}: ${lightValue}`}
          </p>
        </div>
      </div>
    </li>
  );
}
