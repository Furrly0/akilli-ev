"use client";

import { Car, House as HouseIcon } from "lucide-react";
import { useHouse } from "../HouseProvider";
import { carKeys, type CarKey } from "../state";
import type { HouseTexts } from "../texts";

// Otoparkın paneli: hangi araba sizin, yolda mı yerinde mi
export function CarPanel({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const text = t.tour.cars;
  const away = house.carOut === house.myCar;
  const Icon = away ? HouseIcon : Car;

  // Başka araba seçilince yoldaki araba yerinde sayılır
  function choose(car: CarKey) {
    if (car !== house.myCar) change({ myCar: car, carOut: null });
  }

  return (
    <section>
      <h3 className="text-lg font-semibold">{text.title}</h3>
      <div role="group" aria-label={text.title} className="mt-2 grid grid-cols-3 gap-1 rounded-button bg-bg p-1">
        {carKeys.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === house.myCar}
            onClick={() => choose(key)}
            className={`min-h-11 rounded-small px-1 text-sm font-semibold transition-colors ${
              key === house.myCar ? "bg-primary text-on-primary" : "hover:bg-secondary"
            }`}
          >
            {text[key]}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-2 text-sm text-muted">
        {(away ? text.away : text.parked).replace("{car}", text[house.myCar])}
      </p>
      <button
        type="button"
        onClick={() => change({ carOut: away ? null : house.myCar })}
        className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-primary font-semibold text-on-primary hover:bg-primary-hover"
      >
        <Icon aria-hidden="true" className="size-5" />
        {away ? text.home : text.leave}
      </button>
    </section>
  );
}
