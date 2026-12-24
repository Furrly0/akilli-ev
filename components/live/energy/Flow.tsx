"use client";

import { motion, useReducedMotion } from "motion/react";

export type Point = [x: number, y: number];

// Bir akış çizgisi: koyu kablo ve içinde akan amber noktalar.
// Güç büyüdükçe noktalar çoğalır ve hızlanır; güç sıfırsa kablo silikleşir.
export function Flow({ points, power }: { points: Point[]; power: number }) {
  const reducedMotion = useReducedMotion();
  const level = power <= 0 ? 0 : power < 1 ? 1 : power < 3 ? 2 : 3;
  const line = points.map((point) => point.join(",")).join(" ");

  // Her köşeye kadar olan yol (0-1): noktalar bütün yolda aynı hızla gider
  const lengths = points.map(([x, y], i) => (i === 0 ? 0 : Math.hypot(x - points[i - 1][0], y - points[i - 1][1])));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const times = lengths.map((_, i) => lengths.slice(0, i + 1).reduce((sum, length) => sum + length, 0) / total);

  const speed = [0, 70, 130, 220][level]; // saniyede kaç birim
  const count = level === 0 ? 0 : Math.max(1, Math.round((total / 130) * (0.5 + level * 0.3)));
  const duration = total / (speed || 1);

  return (
    <g className="transition-opacity duration-300" style={{ opacity: level === 0 ? 0.3 : 1 }}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points={line} className="stroke-on-dark" strokeWidth={14} />
        {/* Azaltılmış harekette nokta akmaz; çalışan kablonun kendisi amber olur */}
        <polyline
          points={line}
          className={reducedMotion && level > 0 ? "stroke-accent" : "stroke-dark"}
          strokeWidth={10}
        />
      </g>
      {!reducedMotion &&
        Array.from({ length: count }, (_, i) => (
          <motion.circle
            key={`${level}-${i}`}
            r={5}
            className="fill-accent"
            initial={{ x: points[0][0], y: points[0][1] }}
            animate={{ x: points.map(([x]) => x), y: points.map(([, y]) => y) }}
            transition={{ duration, times, ease: "linear", repeat: Infinity, delay: (-i * duration) / count }}
          />
        ))}
    </g>
  );
}
