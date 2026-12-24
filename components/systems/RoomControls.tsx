import { Minus, Plus } from "lucide-react";
import type { KeyboardEvent } from "react";
import { heatLimits, roomKeys, type Room, type RoomKey } from "./home";
import { Switch } from "./Switch";
import type { PanelTexts } from "./texts";

type Props = {
  t: PanelTexts;
  room: Room;
  selected: RoomKey;
  onSelect: (room: RoomKey) => void;
  onChange: (change: Partial<Room>) => void;
};

const roundButton =
  "flex size-12 items-center justify-center rounded-full border border-primary text-primary transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:border-secondary disabled:text-muted disabled:hover:bg-transparent";

export function RoomControls({ t, room, selected, onSelect, onChange }: Props) {
  // Sekmelerde sağ ve sol ok tuşları yandaki odaya geçer
  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = roomKeys.indexOf(selected) + step;
    const next = roomKeys[(index + roomKeys.length) % roomKeys.length];
    onSelect(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <div className="flex flex-1 flex-col rounded-card bg-surface p-5 text-text sm:p-6 [&_:focus-visible]:outline-primary">
      <div role="tablist" aria-label={t.roomTitle} onKeyDown={onKeyDown} className="flex border-b border-secondary">
        {roomKeys.map((key) => {
          const active = key === selected;
          return (
            <button
              key={key}
              id={`tab-${key}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="room-panel"
              tabIndex={active ? 0 : -1}
              onClick={() => onSelect(key)}
              className={`-mb-px min-h-12 flex-auto border-b-2 px-1 text-sm transition-colors sm:text-base ${
                active ? "border-primary font-semibold text-primary" : "border-transparent hover:text-primary"
              }`}
            >
              {t.rooms[key]}
            </button>
          );
        })}
      </div>

      <div
        id="room-panel"
        role="tabpanel"
        aria-labelledby={`tab-${selected}`}
        className="flex flex-1 flex-col justify-between gap-4 pt-4"
      >
        <Switch
          label={t.light}
          on={room.light}
          stateText={room.light ? t.on : t.off}
          onChange={(light) => onChange({ light })}
        />

        {/* Parlaklık: görünen çubuk süs, asıl sürgü üstündeki saydam input */}
        <div className="relative h-14 overflow-hidden rounded-button bg-secondary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary">
          <div
            className="absolute inset-y-0 left-0 border-r-4 border-text bg-accent"
            style={{ width: room.light ? `${room.level}%` : 0 }}
          />
          <p aria-hidden="true" className="absolute inset-0 flex items-center justify-between px-4 font-semibold">
            <span>{t.level}</span>
            <span>{room.light ? t.percent.replace("{n}", String(room.level)) : t.off}</span>
          </p>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={room.level}
            disabled={!room.light}
            aria-label={t.level}
            aria-valuetext={t.percent.replace("{n}", String(room.level))}
            onChange={(event) => onChange({ level: Number(event.target.value) })}
            className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">{t.heat}</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={t.cooler}
              disabled={room.heat <= heatLimits.min}
              onClick={() => onChange({ heat: room.heat - 1 })}
              className={roundButton}
            >
              <Minus aria-hidden="true" className="size-5" />
            </button>
            <output className="w-20 text-center font-heading text-5xl font-semibold tabular-nums">{room.heat}°</output>
            <button
              type="button"
              aria-label={t.warmer}
              disabled={room.heat >= heatLimits.max}
              onClick={() => onChange({ heat: room.heat + 1 })}
              className={roundButton}
            >
              <Plus aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>

        <Switch
          label={t.blind}
          on={room.blind}
          stateText={room.blind ? t.on : t.off}
          onChange={(blind) => onChange({ blind })}
        />
      </div>
    </div>
  );
}
