"use client";

import { House as Dock, Pause, Play } from "lucide-react";
import { motion, useTransform } from "motion/react";
import { useHouse } from "../../HouseProvider";
import type { HouseTexts } from "../../texts";
import { tours, type RobotKey } from "../visuals/robotPaths";

const button =
  "flex min-h-11 items-center justify-center gap-2 rounded-button px-3 text-sm font-semibold transition active:scale-97";

// Robotun ayarı: durumu, turun yüzdesi, başlat ya da duraklat, yuvaya dön
export function RobotPanel({ t, robot }: { t: HouseTexts; robot: RobotKey }) {
  const { house, change } = useHouse();
  const state = house[robot];
  const running = state === "running";
  const waiting = running && robot === "vacuum" && house.bell;

  // Yüzde, fotoğraftaki robotun ilerlemesinden okunur
  const { progress } = tours[robot];
  const percent = useTransform(progress, (value) => t.light.percent.replace("{n}", String(Math.round(value * 100))));

  const Icon = running ? Pause : Play;
  const action = running ? t.robots.pause : state === "paused" ? t.robots.resume : t.robots.start;

  return (
    <div>
      <p aria-live="polite" className="text-sm">
        {waiting ? t.robots.waiting : t.robots[robot][state]}
      </p>
      {state !== "dock" && (
        <div className="mt-3">
          <p className="flex justify-between text-sm font-semibold">
            {t.robots.tour}
            <motion.span className="tabular-nums">{percent}</motion.span>
          </p>
          <div aria-hidden="true" className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
            <motion.div className="size-full origin-left bg-primary" style={{ scaleX: progress }} />
          </div>
        </div>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => change({ [robot]: running ? "paused" : "running" })}
          className={`${button} bg-primary text-on-primary hover:bg-primary-hover`}
        >
          <Icon aria-hidden="true" className="size-4" />
          {action}
        </button>
        <button
          type="button"
          disabled={state === "dock"}
          onClick={() => change({ [robot]: "dock" })}
          className={`${button} bg-surface hover:bg-secondary disabled:pointer-events-none disabled:opacity-50`}
        >
          <Dock aria-hidden="true" className="size-4" />
          {t.robots.dock}
        </button>
      </div>
    </div>
  );
}
