"use client";

import { Clapperboard, DoorOpen, Gamepad2, type LucideIcon } from "lucide-react";
import { useAnimate, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { useHouse } from "../HouseProvider";
import { HouseTablet, sceneIcons, useTablet } from "../HouseTablet";
import { sceneKeys, type SceneKey, type SystemKey } from "../state";
import type { HouseTexts } from "../texts";
import type { Stop, Walk } from "./types";

// Karakterin durduğu yere uyan sahne önerisi
const suggestions: Partial<Record<Stop, { Icon: LucideIcon; action: "movie" | "game" | "away" }>> = {
  sofa: { Icon: Clapperboard, action: "movie" },
  tv: { Icon: Gamepad2, action: "game" },
  entrance: { Icon: DoorOpen, action: "away" },
};

const growTime = 0.55; // telefon elden yerine bu kadar saniyede gelir
const showTime = 0.15; // sonra ekranı açılır

type Props = { t: HouseTexts; walk: Walk; className: string };

// Karakterin cep telefonu. Elindeki küçük telefonun yerinden büyüyerek gelir, içinde evin kumandası vardır.
export function WalkPhone({ t, walk, className }: Props) {
  const { house, playScene } = useHouse();
  const [forgotten, setForgotten] = useState<"oven" | "music" | null>(null); // evden çıkarken açık kalan
  const tablet = useTablet(t);
  const place = useRef<HTMLDivElement>(null);
  const [phone, animate] = useAnimate<HTMLDivElement>();
  const still = useReducedMotion();
  const suggestion = walk.going || house.bell ? undefined : suggestions[walk.at]; // yürürken ve zil çalarken öneri yok

  // Karakter yeni bir durağa varınca, Cihazlar sekmesi açıksa bulunduğu oda açılır
  const [seenStop, setSeenStop] = useState<Stop | null>(null);
  if (seenStop !== walk.at) {
    setSeenStop(walk.at);
    if (tablet.system === "devices" && tablet.room !== walk.room) tablet.openRoom(walk.room);
  }

  // Sahne her şeyi kapatır; telefon, çıkarken neyin açık kaldığını da söyler
  function play(key: SceneKey) {
    setForgotten(house.oven ? "oven" : house.music ? "music" : null);
    playScene(key);
  }

  function openSystem(next: SystemKey) {
    tablet.openSystem(next);
    if (next === "devices") tablet.openRoom(walk.room);
  }

  useLayoutEffect(() => {
    // "Geç" düğmesi odaktayken kaybolduysa klavye odağı telefona geçer
    if (document.activeElement === document.body) phone.current.focus({ preventScroll: true });
    const hand = document.querySelector("[data-walk-phone]")?.getBoundingClientRect();
    const slot = place.current;
    if (still || !hand || !slot) {
      animate(phone.current, { opacity: [0, 1] }, { duration: showTime });
      return;
    }
    // Eldeki telefon ile paneldeki yerinin merkezleri arasındaki fark
    const end = slot.getBoundingClientRect();
    const x = hand.left + hand.width / 2 - (end.left + end.width / 2);
    const y = hand.top + hand.height / 2 - (end.top + end.height / 2);
    const scale = Math.max(hand.height / end.height, 0.03);
    slot.style.zIndex = "20"; // büyürken yapışık sahnenin önünde, sonra arkasından kayar
    animate(phone.current, { x: [x, 0], y: [y, 0], scale: [scale, 1] }, { duration: growTime, ease: [0.22, 1, 0.36, 1] }).then(
      () => (slot.style.zIndex = ""),
    );
    animate("[data-screen]", { opacity: [0, 1] }, { duration: showTime, delay: growTime });
    // Yalnız telefon ilk çıktığında çalışır
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={place} className={className}>
      <div
        ref={phone}
        role="group"
        aria-label={t.walk.phone}
        tabIndex={-1}
        className="flex h-full flex-col rounded-frame border border-muted bg-dark p-2 shadow-card outline-none"
      >
        <span aria-hidden="true" className="mx-auto mt-0.5 mb-2 h-1.5 w-16 shrink-0 rounded-full bg-muted" />
        <div data-screen className="min-h-0 flex-1 overscroll-contain rounded-card bg-surface p-3 [scrollbar-width:thin] md:overflow-y-auto">
          <button
            type="button"
            role="switch"
            aria-checked={walk.lightsFollow}
            onClick={() => walk.setLightsFollow(!walk.lightsFollow)}
            className="flex min-h-11 w-full items-center justify-between gap-3 px-1 text-left text-sm font-semibold"
          >
            {t.walk.lightsFollow}
            <span className={`flex h-7 w-12 rounded-full p-1 transition-colors ${walk.lightsFollow ? "bg-primary" : "bg-muted"}`}>
              <span className={`size-5 rounded-full bg-surface transition-transform ${walk.lightsFollow ? "translate-x-5" : ""}`} />
            </span>
          </button>

          {house.guard === "away" && <LeavingNote t={t} forgotten={forgotten} />}

          {suggestion && house.guard === "home" && (
            <button
              type="button"
              onClick={() => play(suggestion.action)}
              className="mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-accent px-3 font-semibold text-text active:scale-97"
            >
              <suggestion.Icon aria-hidden="true" className="size-5" />
              {t.walk.suggestions[suggestion.action]}
            </button>
          )}

          {/* Sahneler yana kayar */}
          <div role="group" aria-label={t.scenesTitle} className="-mx-1.5 my-1 flex gap-1.5 overflow-x-auto p-1.5 [scrollbar-width:none]">
            {sceneKeys.map((key) => {
              const Icon = sceneIcons[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => play(key)}
                  className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-button bg-bg px-3 text-sm font-semibold whitespace-nowrap hover:bg-secondary"
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {t.scenes[key]}
                </button>
              );
            })}
          </div>

          <HouseTablet t={t} tablet={{ ...tablet, openSystem }} quiet />
        </div>
      </div>
    </div>
  );
}

// Evden çıkınca telefonun söylediği: kapattığı cihaz ve açık kalan pencere
function LeavingNote({ t, forgotten }: { t: HouseTexts; forgotten: "oven" | "music" | null }) {
  const { house, change } = useHouse();
  return (
    <div aria-live="polite" className="mt-1 grid gap-2 rounded-button bg-secondary p-3 text-sm font-semibold">
      <p>{forgotten ? t.walk.leaving[forgotten] : t.walk.leaving.clear}</p>
      {house.window && (
        <p className="flex items-center justify-between gap-2">
          {t.walk.leaving.window}
          <button
            type="button"
            onClick={() => change({ window: false, alarm: null })}
            className="min-h-11 rounded-button bg-primary px-4 text-on-primary"
          >
            {t.walk.leaving.close}
          </button>
        </p>
      )}
    </div>
  );
}
