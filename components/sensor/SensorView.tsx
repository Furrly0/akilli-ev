"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

export type Visitor = "person" | "cat";

export const passSeconds = 1.6; // geçiş bu kadar sürer
const zones = [0, 1, 2, 3, 4, 5]; // sensörün baktığı altı dikey bölge, soldan sağa
const crossed = [4, 3, 2]; // kapıdan merdivene yürüyenin geçtiği bölgeler, sırayla

// Sensörün gördüğü: görüntü yok, yalnız bölgeler ve içlerinden geçen sıcak bir leke.
// passing: o anda geçen kim; run: her geçişte artar ve hareketi baştan başlatır.
export function SensorView({ passing, run }: { passing: Visitor | null; run: number }) {
  const reducedMotion = useReducedMotion();
  const person = passing === "person";

  return (
    <div className="absolute inset-0 bg-dark">
      {/* Aynı fotoğraf, yüz ya da kişi seçilemeyecek kadar bulanık */}
      <Image src="/gorseller/koridor-karanlik.webp" alt="" fill sizes="128px" className="scale-125 object-cover opacity-35 blur-3xl grayscale" />

      <div className="absolute inset-0 grid grid-cols-6 gap-[1%] p-[1%]">
        {zones.map((zone) => {
          const order = crossed.indexOf(zone);
          const glow = {
            initial: { opacity: 0 },
            animate: { opacity: reducedMotion ? 1 : [0, 1, 0] },
            transition: reducedMotion ? { duration: 0 } : { duration: 0.75, delay: order * 0.42 },
          };
          return (
            <div key={zone} className="grid grid-rows-[1fr_18%] gap-[2%]">
              {/* Üstteki uzun bölge insanı, alttaki küçük bölge evcil hayvanı görür */}
              <div className="relative rounded-small bg-on-dark/7">
                {person && order >= 0 && <motion.div key={run} {...glow} className="absolute inset-0 rounded-small bg-accent/70" />}
              </div>
              <div className="relative rounded-small bg-on-dark/7">
                {passing === "cat" && order >= 0 && <motion.div key={run} {...glow} className="absolute inset-0 rounded-small bg-on-dark/25" />}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sıcak leke: insanda büyük ve yüksek, kedide küçük ve yerde */}
      {passing && (
        <motion.div
          key={run}
          initial={{ x: "27%", opacity: 0 }}
          animate={reducedMotion ? { x: "8%", opacity: 1 } : { x: ["27%", "-15%"], opacity: [0, 1, 1, 0] }}
          transition={reducedMotion ? { duration: 0 } : { duration: passSeconds, ease: "linear" }}
          className="absolute inset-0"
        >
          <div
            className={`absolute left-1/2 -translate-x-1/2 bg-[radial-gradient(closest-side,var(--accent),transparent)] ${
              person ? "top-[12%] h-[84%] w-[24%]" : "bottom-[1%] h-[18%] w-[11%] opacity-60"
            }`}
          />
        </motion.div>
      )}
    </div>
  );
}
