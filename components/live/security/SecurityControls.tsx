"use client";

import { BellOff, Camera, Lock, LockOpen, TriangleAlert } from "lucide-react";
import { useRef, useState } from "react";
import { useHouse } from "../HouseProvider";
import type { HouseTexts } from "../texts";
import { CameraView } from "./CameraView";
import { HoldButton } from "./HoldButton";
import { UnlockConfirm } from "./UnlockConfirm";
import { useLocking } from "./useLocking";

// Tabletteki güvenlik ayarları: kilit, evde/dışarıda, evi emanet etme ve kamera
export function SecurityControls({ t }: { t: HouseTexts }) {
  const { house, change, playScene } = useHouse();
  const locking = useLocking(house.locked);
  const [asking, setAsking] = useState(false);
  const [stopped, setStopped] = useState(false);
  const guardGroup = useRef<HTMLDivElement>(null);
  const text = t.security;

  const DoorIcon = house.locked ? Lock : LockOpen;
  const doorState = locking ? text.locking : house.locked ? text.locked : text.doorOpen;
  const windowLeft = stopped && house.window;

  function pressLock() {
    if (locking) return;
    if (house.locked) setAsking(true);
    else change({ locked: true });
  }

  // Pencere açıkken evden çıkılmaz: önce onu kapatmayı önerir
  function leave(action: () => void) {
    setStopped(house.window);
    if (!house.window) action();
  }

  // Kart kaybolunca klavye odağı boşa düşmesin
  function closeCard(part: Parameters<typeof change>[0]) {
    change(part);
    guardGroup.current?.focus();
  }

  return (
    <div className="grid gap-3">
      <div role="alert" className="empty:absolute">
        {house.alarm && (
          <div className="rounded-card border-2 border-error p-3">
            <p className="flex items-center gap-2 font-semibold text-error">
              <TriangleAlert aria-hidden="true" className="size-5 shrink-0" />
              {text.alarm[house.alarm]}
            </p>
            <p className="text-sm text-muted">{text.alarmPlace}</p>
            <button
              type="button"
              onClick={() => closeCard({ alarm: null })}
              className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-button bg-error font-semibold text-on-primary"
            >
              <BellOff aria-hidden="true" className="size-5" />
              {text.silence}
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        aria-disabled={locking}
        onClick={pressLock}
        className={`flex min-h-16 items-center gap-3 rounded-card px-4 py-2 text-left transition-colors duration-300 ${
          house.locked && !locking ? "bg-accent text-dark" : "bg-bg"
        }`}
      >
        <DoorIcon aria-hidden="true" className="size-7 shrink-0" />
        <span className="flex-1">
          <span className="block font-semibold">{text.door}</span>
          <span aria-live="polite" className="block text-sm">
            {doorState}
          </span>
        </span>
        {!locking && <span className="font-semibold underline">{house.locked ? text.unlock : text.lock}</span>}
      </button>
      {asking && <UnlockConfirm t={t} onClose={() => setAsking(false)} />}

      <div ref={guardGroup} tabIndex={-1} role="group" aria-label={text.guardTitle}>
        <div className="grid grid-cols-2 gap-1 rounded-button bg-bg p-1">
          {/* İç kameraların kapağı da uyar: evdeyken kapalı, dışarıdayken açık */}
          {(["home", "away"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={house.guard === key}
              onClick={() =>
                key === "home" ? change({ guard: "home", alarm: null, lens: false }) : leave(() => change({ guard: "away", lens: true }))
              }
              className={`min-h-11 rounded-small font-semibold transition-colors ${
                house.guard === key ? "bg-primary text-on-primary" : "hover:bg-secondary"
              }`}
            >
              {text.guard[key]}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mt-1 text-sm text-muted">
          {text.duty[house.guard]}
        </p>
      </div>

      <div>
        <HoldButton
          label={text.hold}
          blocked={house.window}
          stopped={windowLeft}
          onDone={() => leave(() => playScene("away"))}
        />
        <div role="status">
          {windowLeft && (
            <div className="mt-2 rounded-card bg-bg p-3">
              <p className="font-semibold">{text.windowLeft}</p>
              <button
                type="button"
                onClick={() => closeCard({ window: false })}
                className="mt-2 min-h-11 w-full rounded-button border-2 border-primary font-semibold text-primary hover:bg-secondary"
              >
                {text.closeWindow}
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => leave(() => playScene("away"))}
          className="mt-1 min-h-11 w-full rounded-button text-sm font-semibold text-primary underline hover:bg-secondary"
        >
          {text.now}
        </button>
      </div>

      <button
        type="button"
        aria-expanded={house.camera}
        onClick={() => change({ camera: !house.camera })}
        className="flex min-h-12 items-center justify-center gap-2 rounded-button border-2 border-primary font-semibold text-primary hover:bg-secondary"
      >
        <Camera aria-hidden="true" className="size-5" />
        {text.spots.camera}
      </button>
      {house.camera && <CameraView t={t} />}
    </div>
  );
}
