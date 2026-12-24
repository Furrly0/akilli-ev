"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const holdTime = 1500;

// Basılı tutunca çevresi dolan düğme. "blocked" iken çizgi yarıda durur.
type Props = {
  label: string;
  blocked: boolean; // evden çıkmaya engel var mı (açık pencere)
  stopped: boolean; // engel yüzünden yarıda kaldı mı
  onDone: () => void; // süre dolunca ya da engele gelince çalışır
};

export function HoldButton({ label, blocked, stopped, onDone }: Props) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const time = blocked ? holdTime / 2 : holdTime;
  const filled = stopped ? 0.5 : holding ? (blocked ? 0.5 : 1) : 0;

  useEffect(() => () => clearTimeout(timer.current), []);

  function start() {
    clearTimeout(timer.current);
    setHolding(true);
    timer.current = setTimeout(onDone, time);
  }

  function stop() {
    clearTimeout(timer.current);
    setHolding(false);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) start(); // tuş basılı kaldıkça tekrar tekrar başlamasın
  }

  return (
    <button
      type="button"
      onPointerDown={(event) => event.button === 0 && start()}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={onKeyDown}
      onKeyUp={stop}
      onBlur={stop}
      onContextMenu={(event) => event.preventDefault()}
      className="relative min-h-14 w-full touch-manipulation rounded-button bg-primary px-4 font-semibold text-on-primary select-none hover:bg-primary-hover"
    >
      {label}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <rect
          x="2"
          y="2"
          rx="10"
          pathLength={1}
          strokeDasharray={1}
          className="fill-none stroke-accent stroke-4"
          style={{
            width: "calc(100% - 4px)",
            height: "calc(100% - 4px)",
            strokeDashoffset: 1 - filled,
            opacity: filled ? 1 : 0,
            transition: holding ? `stroke-dashoffset ${time}ms linear` : "stroke-dashoffset 200ms, opacity 200ms",
          }}
        />
      </svg>
    </button>
  );
}
