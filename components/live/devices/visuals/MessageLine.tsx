"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";

type Point = { x: number; y: number };

const tablet: Point = { x: 716, y: 414 }; // duvardaki tablet: evin beyni
const travelTime = 0.6; // saniye

// Kamera yaklaşınca çizgi kalınlaşmasın diye ölçüler yakınlığa bölünür
const lineWidth = (width: number) => ({ strokeWidth: `calc(${width}px / var(--zoom, 1))` });
const sameSize = { transform: "scale(calc(1 / var(--zoom, 1)))" };

// Mesajın yolculuğu: dokunuş duvardaki tabletten eşyaya gider.
// id her değiştiğinde çizim baştan oynar. HousePhoto'nun içine konur.
export function MessageLine({ target, id }: { target: Point | null; id: number }) {
  if (!target) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 1074 756" className="pointer-events-none absolute inset-0 size-full">
      <Trip key={id} target={target} />
    </svg>
  );
}

function Trip({ target }: { target: Point }) {
  const reducedMotion = useReducedMotion();
  const travel = useMotionValue(0); // 0 tablette, 1 eşyada

  useEffect(() => {
    const trip = animate(travel, 1, { duration: reducedMotion ? 0 : travelTime, ease: "easeInOut" });
    return () => trip.stop();
  }, [travel, reducedMotion]);

  // Yolu yukarı doğru büken nokta: çizgi düz değil, hafif kavisli olur
  const bend: Point = {
    x: (tablet.x + target.x) / 2 + (target.y - tablet.y) * 0.2,
    y: (tablet.y + target.y) / 2 - Math.abs(target.x - tablet.x) * 0.25,
  };
  const path = `M${tablet.x} ${tablet.y} Q${bend.x} ${bend.y} ${target.x} ${target.y}`;

  // Işığın kavisli yoldaki yeri (ikinci derece Bezier formülü)
  const onPath = (axis: "x" | "y") => (part: number) =>
    (1 - part) ** 2 * tablet[axis] + 2 * (1 - part) * part * bend[axis] + part ** 2 * target[axis];
  const x = useTransform(travel, onPath("x"));
  const y = useTransform(travel, onPath("y"));

  const arrival = reducedMotion ? 0 : travelTime;

  return (
    <g>
      {/* Eşyaya varınca çizgi ve nokta söner */}
      <motion.g initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: arrival + 0.15, duration: 0.5 }}>
        <g fill="none" strokeLinecap="round">
          <motion.path d={path} className="stroke-dark/40" style={{ ...lineWidth(6), pathLength: travel }} />
          <motion.path d={path} className="stroke-accent" style={{ ...lineWidth(2.5), pathLength: travel }} />
        </g>
        <motion.g style={{ x, y }}>
          <g style={sameSize}>
            <circle r="13" className="fill-accent/30" />
            <circle r="6" className="fill-accent" />
            <circle r="3" className="fill-on-dark" />
          </g>
        </motion.g>
      </motion.g>

      {/* Tek halka: açılır ve söner */}
      <g transform={`translate(${target.x} ${target.y})`}>
        <g style={sameSize}>
          <motion.circle
            r="44"
            className="fill-none stroke-accent"
            strokeWidth="4"
            initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.3 }}
            animate={{ opacity: [0, 1, 0], scale: 1 }}
            transition={{ delay: arrival, duration: 0.8, ease: "easeOut" }}
          />
        </g>
      </g>
    </g>
  );
}
