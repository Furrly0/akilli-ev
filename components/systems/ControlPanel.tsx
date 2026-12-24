"use client";

import { Clapperboard, DoorOpen, Info, Moon, Sunrise } from "lucide-react";
import { useState } from "react";
import { CameraCard, DoorCard, VisitorCard } from "./AccessCards";
import { HouseView } from "./HouseView";
import {
  roomKeys,
  scenarioKeys,
  scenarios,
  viewKeys,
  type Room,
  type RoomKey,
  type ScenarioKey,
  type View,
} from "./home";
import { RoomControls } from "./RoomControls";
import type { PanelTexts } from "./texts";

const scenarioIcons = { morning: Sunrise, away: DoorOpen, movie: Clapperboard, night: Moon };

// Seçili düğme beyaz, diğerleri yeşil
const choice = (active: boolean) =>
  `rounded-button font-semibold transition-colors ${active ? "bg-surface text-text" : "bg-primary text-on-primary hover:bg-primary-hover"}`;

export function ControlPanel({ t }: { t: PanelTexts }) {
  const [home, setHome] = useState(scenarios.morning);
  const [scenario, setScenario] = useState<ScenarioKey | null>("morning");
  const [selected, setSelected] = useState<RoomKey>("living");
  const [locked, setLocked] = useState(true);
  const [view, setView] = useState<View>("owner");

  // Senaryo bütün odaları değiştirir ve kapıyı kilitler; kapıyı hiçbir senaryo açmaz
  function applyScenario(key: ScenarioKey) {
    setScenario(key);
    setHome(scenarios[key]);
    setLocked(true);
  }

  // Seçili odada tek bir ayar değişince senaryo seçimi kalkar
  function changeRoom(change: Partial<Room>) {
    setScenario(null);
    setHome({ ...home, rooms: { ...home.rooms, [selected]: { ...home.rooms[selected], ...change } } });
  }

  // Durum özeti: açık ışık sayısı, ortalama sıcaklık ve kapı
  const rooms = roomKeys.map((key) => home.rooms[key]);
  const lightCount = rooms.filter((room) => room.light).length;
  const heat = Math.round(rooms.reduce((sum, room) => sum + room.heat, 0) / rooms.length);
  const status = [t.lightsOn[lightCount], `${heat}°`, locked ? t.locked : t.unlocked].join(" · ");

  return (
    <section className="dark-zone bg-dark text-on-dark">
      <div className="container-site py-20 lg:py-28">
        <h2 className="text-[2.75rem] font-semibold leading-none tracking-tight md:text-7xl">{t.title}</h2>
        <p className="mt-5 max-w-2xl text-lg">{t.text}</p>
        <p className="mt-3 flex items-start gap-2 font-semibold">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          {t.notice}
        </p>

        <div className="mt-12 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <p aria-live="polite" className="font-heading text-2xl font-semibold md:text-3xl">
            {status}
          </p>
          <div role="group" aria-label={t.viewTitle} className="flex gap-1 self-start rounded-button bg-primary p-1">
            {viewKeys.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                onClick={() => setView(key)}
                className={`min-h-11 px-3 sm:px-5 ${choice(view === key)}`}
              >
                {t.views[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-site mt-6">
          <div className="col-span-full lg:col-span-7">
            <HouseView t={t} home={home} selected={selected} onSelect={setSelected} />
          </div>

          <div className="col-span-full flex flex-col gap-6 lg:col-span-5">
            <div role="group" aria-label={t.scenarioTitle} className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2">
              {scenarioKeys.map((key) => {
                const Icon = scenarioIcons[key];
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={scenario === key}
                    onClick={() => applyScenario(key)}
                    className={`flex min-h-16 items-center gap-3 px-4 text-left leading-tight ${choice(scenario === key)}`}
                  >
                    <Icon aria-hidden="true" className="size-6 shrink-0" />
                    {t.scenarios[key]}
                  </button>
                );
              })}
            </div>
            <RoomControls
              t={t}
              room={home.rooms[selected]}
              selected={selected}
              onSelect={setSelected}
              onChange={changeRoom}
            />
          </div>

          <DoorCard t={t.door} view={view} locked={locked} onChange={setLocked} />
          <CameraCard t={t} view={view} dark={home.dark} />
          <VisitorCard t={t.visitor} view={view} />
        </div>
      </div>
    </section>
  );
}
