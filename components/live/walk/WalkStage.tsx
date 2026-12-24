"use client";

import { useReducedMotion, useSpring, useTransform } from "motion/react";
import { useSyncExternalStore, type KeyboardEvent, type MouseEvent } from "react";
import { cameraTransform, HousePhoto } from "../HousePhoto";
import type { HouseTexts } from "../texts";
import { floorClip, nearestStop, places, stops, stopToward } from "./floor";
import type { useWalk } from "./useWalk";
import { Walker } from "./Walker";

// Kameranın gördüğü alan (fotoğraf ölçüsünde): telefonda daha yakın
const views = {
  wide: { width: 520, height: 325, shape: "aspect-[16/10]" },
  small: { width: 300, height: 211, shape: "aspect-[1074/756]" },
};

// Ok ve WASD tuşlarının yönü
const directions: Record<string, [dx: number, dy: number]> = {
  arrowleft: [-1, 0],
  arrowright: [1, 0],
  arrowup: [0, -1],
  arrowdown: [0, 1],
  a: [-1, 0],
  d: [1, 0],
  w: [0, -1],
  s: [0, 1],
};

const wideScreen = "(min-width: 768px)";
function watchScreen(update: () => void) {
  const query = matchMedia(wideScreen);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

const keepInside = (value: number, max: number) => Math.min(max, Math.max(0, value));

type Props = {
  t: HouseTexts;
  walk: ReturnType<typeof useWalk>;
  phoneSide: boolean; // sağ üçte birde telefon var mı
  sizes: string;
};

// Gezme sahnesi: karakteri izleyen ev fotoğrafı, zemindeki halkalar ve ok tuşları
export function WalkStage({ t, walk, phoneSide, sizes }: Props) {
  const reducedMotion = useReducedMotion();
  const wide = useSyncExternalStore(watchScreen, () => matchMedia(wideScreen).matches, () => false);
  const view = wide ? views.wide : views.small;
  const zoom = 1074 / view.width;

  // Karakter görünen alanın ortasında durur; kamera fotoğrafın dışına taşmaz
  const { x, y } = walk.position;
  const center = view.width * (phoneSide ? 1 / 3 : 1 / 2);
  const leftGoal = useTransform(() => keepInside(x.get() - center, 1074 - view.width));
  const topGoal = useTransform(() => keepInside(y.get() - view.height * 0.7, 756 - view.height));
  const softLeft = useSpring(leftGoal, { stiffness: 60, damping: 18 });
  const softTop = useSpring(topGoal, { stiffness: 60, damping: 18 });
  const [left, top] = reducedMotion ? [leftGoal, topGoal] : [softLeft, softTop];
  const transform = useTransform(() => cameraTransform(left.get(), top.get(), zoom));

  function pressKey(event: KeyboardEvent) {
    const direction = directions[event.key.toLowerCase()];
    if (!direction || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const next = stopToward(walk.going ?? walk.at, ...direction);
    if (next) walk.goTo(next);
  }

  // Zeminin boş yerine dokununca en yakın durağa gider
  function pressFloor(event: MouseEvent) {
    const floor = event.currentTarget.getBoundingClientRect();
    walk.goTo(
      nearestStop({
        x: ((event.clientX - floor.left) / floor.width) * 1074,
        y: ((event.clientY - floor.top) / floor.height) * 756,
      }),
    );
  }

  const names = t.walk.stops;
  const arrived = walk.phone === "hand" && !walk.going;

  return (
    <div role="group" aria-label={t.walk.stageLabel} tabIndex={0} onKeyDown={pressKey} className="rounded-card lg:rounded-frame">
      <HousePhoto alt={t.houseAlt} sizes={sizes} shape={view.shape} follow={{ transform, zoom }}>
        <div aria-hidden="true" onClick={pressFloor} className="absolute inset-0 cursor-pointer" style={{ clipPath: floorClip }} />
        {stops.map((stop) => (
          <button
            key={stop}
            type="button"
            aria-label={names[stop]}
            aria-current={stop === walk.at && !walk.going ? "location" : undefined}
            onClick={() => walk.goTo(stop)}
            style={{ left: `${(places[stop].x / 1074) * 100}%`, top: `${(places[stop].y / 756) * 100}%` }}
            className={`group absolute grid size-11 -translate-1/2 scale-[calc(1/var(--zoom,1))] place-items-center rounded-full ${
              stop === walk.at && !walk.going ? "pointer-events-none *:opacity-0" : ""
            }`}
          >
            {/* Yere yatık halka; gidilen durakta dolu görünür */}
            <span
              className={`h-4 w-10 rounded-[50%] border-2 border-on-dark shadow-card transition group-hover:scale-115 group-hover:border-accent group-focus-visible:border-accent ${
                stop === walk.going ? "border-accent bg-accent/50" : "bg-on-dark/20"
              }`}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-full hidden rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-text group-hover:block group-focus-visible:block"
            >
              {names[stop]}
            </span>
          </button>
        ))}
        <Walker walk={walk} />
      </HousePhoto>
      <p role="status" className="sr-only">
        {arrived ? t.walk.arrived.replace("{stop}", names[walk.at]) : ""}
      </p>
    </div>
  );
}
