"use client";

import { Play, Undo2 } from "lucide-react";
import type { MouseEvent } from "react";
import type { HouseTexts } from "../texts";
import { automations } from "./automations";
import type { StopKey } from "./types";
import type { AutomationControl } from "./useAutomation";

type Props = { t: HouseTexts; stop: StopKey; automation: AutomationControl };

// Odanın otomasyonları: "Dene"ye basınca adımlar açılır, olan adımın dairesi dolar
export function AutomationList({ t, stop, automation }: Props) {
  const { running, done, start, undo } = automation;

  // "Eski hâline döndür" kaybolunca klavye odağı "Dene"ye geçer
  function pressUndo(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.closest("li")?.querySelector("button")?.focus({ preventScroll: true });
    undo();
  }

  return (
    <section>
      <h3 className="text-lg font-semibold">{t.tour.automationsTitle}</h3>
      <ul className="mt-2 grid gap-2">
        {automations
          .filter((item) => item.stop === stop)
          .map((item) => {
            const { name, steps } = t.tour.automations[item.key];
            const busy = running?.key === item.key;
            const finished = done === item.key;
            const current = busy ? running.step : finished ? steps.length : -1; // kaçıncı adımda
            return (
              <li key={item.key} className="rounded-button bg-bg p-2 pl-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">{name}</span>
                  <button
                    type="button"
                    aria-disabled={busy}
                    aria-label={`${busy ? t.tour.running : t.tour.try}: ${name}`}
                    onClick={() => !busy && start(item)}
                    className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-button px-3 text-sm font-semibold transition-colors ${
                      busy ? "bg-secondary" : "bg-primary text-on-primary hover:bg-primary-hover"
                    }`}
                  >
                    {!busy && <Play aria-hidden="true" className="size-4" />}
                    {busy ? t.tour.running : t.tour.try}
                  </button>
                </div>

                {current >= 0 && (
                  <ol className="mt-2 mb-1 text-sm">
                    {steps.map((text, index) => (
                      <li
                        key={text}
                        aria-current={index === current ? "step" : undefined}
                        className={`relative pb-3 pl-7 transition-colors duration-300 last:pb-1 ${
                          index > current ? "text-muted" : ""
                        } ${index === current ? "font-semibold" : ""}`}
                      >
                        {/* Adımları birbirine bağlayan çizgi */}
                        {index < steps.length - 1 && (
                          <span
                            className={`absolute top-5 bottom-0 left-[0.4375rem] w-0.5 transition-colors duration-300 ${
                              index < current ? "bg-accent" : "bg-secondary"
                            }`}
                          />
                        )}
                        <span
                          className={`absolute top-0.5 left-0 size-4 rounded-full border-2 transition-colors duration-300 ${
                            index <= current ? "border-accent bg-accent" : "border-secondary bg-surface"
                          }`}
                        />
                        {text}
                      </li>
                    ))}
                  </ol>
                )}

                {finished && (
                  <button
                    type="button"
                    onClick={pressUndo}
                    className="mt-1 flex min-h-11 w-full items-center justify-center gap-2 rounded-button border-2 border-primary text-sm font-semibold text-primary hover:bg-secondary"
                  >
                    <Undo2 aria-hidden="true" className="size-4" />
                    {t.tour.undo}
                  </button>
                )}
              </li>
            );
          })}
      </ul>
    </section>
  );
}
