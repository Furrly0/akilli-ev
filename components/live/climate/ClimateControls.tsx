"use client";

import { useHouse } from "../HouseProvider";
import type { HouseTexts } from "../texts";
import { HeatDial } from "./HeatDial";

export function ClimateControls({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const { curtain, curtainGoal } = house;
  const moving = curtain !== curtainGoal;

  // Perdenin durumu: yürürken "Kapanıyor · %50", durunca "Açık", "Kapalı" ya da "Yarı açık · %50"
  let status = t.climate.curtainPart;
  if (moving) status = curtainGoal > curtain ? t.climate.closing : t.climate.opening;
  else if (curtain === 0) status = t.climate.curtainOpen;
  else if (curtain === 100) status = t.climate.curtainClosed;

  const showPercent = moving || (curtain > 0 && curtain < 100);
  const percent = curtainGoal > curtain ? curtain : 100 - curtain; // kapanırken kapanan, yoksa açık kısım

  const curtainButtons = [
    { text: t.climate.open, goal: 0 },
    { text: t.climate.stop, goal: curtain }, // durdurmak: hedefi perdenin şu anki yeri yapmak
    { text: t.climate.close, goal: 100 },
  ];

  return (
    <div className="grid gap-3">
      <HeatDial t={t} heat={house.heat} onChange={(heat) => change({ heat })} />

      <div role="group" aria-label={t.climate.curtain} className="rounded-card bg-bg p-3">
        <p className="flex flex-wrap justify-between gap-x-2 text-sm">
          <span className="font-semibold">{t.climate.curtain}</span>
          <span className="text-muted tabular-nums">
            {/* Yalnız durum okunur; yüzde her adımda okunmasın diye ayrı durur */}
            <span aria-live="polite">{status}</span>
            {showPercent && <span> · {t.climate.percent.replace("{n}", String(percent))}</span>}
          </span>
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {curtainButtons.map(({ text, goal }) => (
            <button
              key={text}
              type="button"
              onClick={() => change({ curtainGoal: goal })}
              className="min-h-11 rounded-button bg-surface text-sm font-semibold transition hover:bg-secondary active:scale-97"
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`flex min-h-18 items-center justify-between gap-3 rounded-card p-3 transition-colors duration-200 ${
          house.window ? "bg-accent text-dark" : "bg-bg"
        }`}
      >
        <p aria-live="polite" className="text-sm">
          <span className="block font-semibold">{t.climate.window}</span>
          {house.window ? t.climate.windowOpen : t.climate.windowClosed}
        </p>
        <button
          type="button"
          onClick={() => change({ window: !house.window })}
          className="min-h-11 shrink-0 rounded-button bg-primary px-3 text-sm font-semibold text-on-primary transition hover:bg-primary-hover active:scale-97"
        >
          {house.window ? t.climate.closeWindow : t.climate.openWindow}
        </button>
      </div>
    </div>
  );
}
