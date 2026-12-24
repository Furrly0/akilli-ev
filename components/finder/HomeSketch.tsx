import type { HomeKey } from "./rules";

// Seçimle değişen küçük ev çizimi: her oda için bir koyu pencere (yalnız süs)
export function HomeSketch({ rooms, home }: { rooms: number; home: HomeKey }) {
  const slots = [0, 1, 2, 3, 4, 5];
  const color = (slot: number) => `transition-colors ${slot < rooms ? "fill-primary" : "fill-bg"}`;

  return (
    <svg viewBox="0 0 132 112" aria-hidden="true" className="w-32 shrink-0 sm:w-40">
      {home === "mustakil" ? (
        <>
          {/* Çatı, gövde ve iki katta üçer pencere */}
          <path d="M66 4 128 42H4Z" className="fill-primary" />
          <rect x="14" y="42" width="104" height="68" className="fill-secondary" />
          {slots.map((slot) => (
            <rect
              key={slot}
              x={27 + (slot % 3) * 30}
              y={slot < 3 ? 80 : 50}
              width="18"
              height="22"
              rx="2"
              className={color(slot)}
            />
          ))}
        </>
      ) : (
        <>
          {/* Dört katlı apartman: ikinci kat ziyaretçinin dairesi */}
          <rect x="8" y="4" width="116" height="106" className="fill-secondary" />
          <rect x="2" y="54" width="128" height="26" rx="3" className="fill-surface stroke-primary stroke-2" />
          {[11, 35, 59, 87].map((y) =>
            slots.map((slot) => (
              <rect
                key={`${y}-${slot}`}
                x={16 + slot * 17.6}
                y={y}
                width="12"
                height="16"
                rx="2"
                className={y === 59 ? color(slot) : "fill-bg"}
              />
            )),
          )}
        </>
      )}
      <path d="M0 111H132" className="stroke-primary stroke-2" />
    </svg>
  );
}
