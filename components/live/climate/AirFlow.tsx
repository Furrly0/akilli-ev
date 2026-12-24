"use client";

import { motion, useReducedMotion } from "motion/react";

// Açık pencereden salona giren hava: üç ince çizgi içeri süzülür
const lines = ["M330 385 q30 -14 60 0 t60 0", "M345 408 q30 -14 60 0 t60 0", "M335 432 q30 -14 60 0 t60 0"];

export function AirFlow() {
  const reducedMotion = useReducedMotion();

  return (
    <svg aria-hidden="true" viewBox="0 0 1074 756" className="pointer-events-none absolute inset-0 size-full">
      {lines.map((line, index) => (
        <motion.path
          key={line}
          d={line}
          className="fill-none stroke-on-dark"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={reducedMotion ? { opacity: 0.7 } : { opacity: [0, 0.8, 0], x: [0, 70], y: [0, 20] }}
          transition={reducedMotion ? { duration: 0 } : { duration: 2.4, delay: index * 0.6, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </svg>
  );
}
