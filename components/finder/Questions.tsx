import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { HomeSketch } from "./HomeSketch";
import { homeKeys, roomLimits, systemKeys, type Choices, type SystemKey } from "./rules";
import type { FinderTexts } from "./texts";

type Props = { t: FinderTexts; choices: Choices; onChange: (change: Partial<Choices>) => void };

const roundButton =
  "flex size-12 items-center justify-center rounded-full border border-primary text-primary transition-colors hover:bg-secondary aria-disabled:cursor-not-allowed aria-disabled:border-secondary aria-disabled:text-muted aria-disabled:hover:bg-transparent";

function Question({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-heading text-2xl font-semibold leading-tight">{title}</legend>
      {hint && <p className="mt-1 text-muted">{hint}</p>}
      {children}
    </fieldset>
  );
}

// Tıklanan alan bütün kutudur; içindeki gerçek checkbox ya da radio klavyeyle de çalışır
function Option(props: { type: "checkbox" | "radio"; name: string; label: string; checked: boolean; onChange: () => void }) {
  const { label, ...input } = props;
  return (
    <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-button border border-muted px-4 py-2 font-semibold leading-tight transition-colors hover:border-primary has-checked:border-primary has-checked:bg-secondary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary">
      <input {...input} className="size-5 shrink-0 accent-primary outline-none" />
      {label}
    </label>
  );
}

export function Questions({ t, choices, onChange }: Props) {
  const { rooms, systems, home } = choices;

  // Sınırda düğme bir şey yapmaz ama odak üstünde kalır (disabled olsaydı klavye yerini kaybederdi)
  function changeRooms(next: number) {
    if (next >= roomLimits.min && next <= roomLimits.max) onChange({ rooms: next });
  }

  // Seçiliyse çıkarır, değilse ekler
  function toggleSystem(key: SystemKey) {
    onChange({ systems: systems.includes(key) ? systems.filter((item) => item !== key) : [...systems, key] });
  }

  return (
    <div className="grid gap-10">
      <Question title={t.roomsQuestion} hint={t.roomsHint}>
        <div className="mt-4 flex items-end justify-between gap-4">
          <div className="flex items-center gap-2 pb-1">
            <button
              type="button"
              aria-label={t.fewer}
              aria-disabled={rooms === roomLimits.min}
              onClick={() => changeRooms(rooms - 1)}
              className={roundButton}
            >
              <Minus aria-hidden="true" className="size-5" />
            </button>
            <output className="w-14 text-center font-heading text-6xl font-semibold leading-none tabular-nums">
              {rooms}
            </output>
            <button
              type="button"
              aria-label={t.more}
              aria-disabled={rooms === roomLimits.max}
              onClick={() => changeRooms(rooms + 1)}
              className={roundButton}
            >
              <Plus aria-hidden="true" className="size-5" />
            </button>
          </div>
          <HomeSketch rooms={rooms} home={home} />
        </div>
      </Question>

      <Question title={t.homeQuestion}>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {homeKeys.map((key) => (
            <Option
              key={key}
              type="radio"
              name="home"
              label={t.homes[key]}
              checked={home === key}
              onChange={() => onChange({ home: key })}
            />
          ))}
        </div>
      </Question>

      <Question title={t.systemsQuestion} hint={t.systemsHint}>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {systemKeys.map((key) => (
            <Option
              key={key}
              type="checkbox"
              name="systems"
              label={t.systems[key]}
              checked={systems.includes(key)}
              onChange={() => toggleSystem(key)}
            />
          ))}
        </div>
      </Question>
    </div>
  );
}
