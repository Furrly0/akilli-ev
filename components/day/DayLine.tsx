"use client";

import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { hours, sceneId, showTime, timeAt } from "@/components/day/hours";
import type { Lang } from "@/lib/i18n";

const lastStop = hours.length - 1;

// Sayfanın neresindeyiz? 0 = ilk sahne, 5 = son sahne, 0.5 = ilk ikisinin arası.
// Bir sahne ekranın altından yükselirken güneş onun saatine doğru yürür.
function readPosition() {
  const screen = window.innerHeight;
  let position = 0;
  for (const hour of hours.slice(1)) {
    const top = document.getElementById(sceneId(hour))!.getBoundingClientRect().top;
    const arrived = (screen * 0.85 - top) / (screen * 0.5);
    position += Math.min(Math.max(arrived, 0), 1);
  }
  return position;
}

// Gün çizgisi: telefonda menünün altında, geniş ekranda sayfanın altında durur.
export function DayLine({ lang, label }: { lang: Lang; label: string }) {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();

  // Bunlar React state'i değil: değişince sayfa yeniden çizilmez, kaydırma akıcı kalır.
  const { scrollY } = useScroll();
  const position = useMotionValue(0);
  const spring = useSpring(position, { stiffness: 120, damping: 26, restDelta: 0.001 });
  const sun = reduceMotion ? position : spring;

  const sunX = useTransform(sun, [0, lastStop], ["0%", "100%"]);
  const lineScale = useTransform(sun, [0, lastStop], [0, 1]);
  const clock = useTransform(sun, (value) => showTime(timeAt(Math.min(Math.max(value, 0), lastStop)), lang));

  // State yalnız başka bir saate geçince değişir
  useMotionValueEvent(position, "change", (value) => {
    const nearest = Math.round(value);
    if (nearest !== active) setActive(nearest);
  });

  // Açılışta, her kaydırmada ve pencere boyutu değişince yeri yeniden oku
  useEffect(() => {
    const update = () => position.set(readPosition());
    update();
    const stopListening = scrollY.on("change", update);
    window.addEventListener("resize", update);
    return () => {
      stopListening();
      window.removeEventListener("resize", update);
    };
  }, [position, scrollY]);

  return (
    <nav
      aria-label={label}
      className="sticky top-18 z-40 overflow-x-clip border-b border-secondary bg-bg lg:bottom-0 lg:top-auto lg:order-last lg:border-b-0 lg:border-t"
    >
      <div className="container-site flex items-center gap-3 lg:gap-10">
        <motion.span
          aria-hidden="true"
          className="w-14 shrink-0 font-heading text-xl font-semibold tabular-nums lg:w-24 lg:text-4xl"
        >
          {clock}
        </motion.span>

        <div className="relative flex-1">
          {/* Çizgi ilk saatin ortasından son saatin ortasına uzanır */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-[calc(100%/12)] top-3 h-0.5 bg-secondary lg:top-5">
            <motion.div className="h-full origin-left bg-primary" style={{ scaleX: lineScale }} />
            <motion.div className="absolute inset-0" style={{ x: sunX }}>
              <span className="absolute -left-2 -top-[7px] size-4 rounded-full border-2 border-primary bg-accent lg:-left-3 lg:-top-[11px] lg:size-6" />
            </motion.div>
          </div>

          <ol className="grid grid-cols-6">
            {hours.map((hour, index) => (
              <li key={hour}>
                <a
                  href={`#${sceneId(hour)}`}
                  aria-current={index === active ? "true" : undefined}
                  className={`flex h-13 items-end justify-center pb-1.5 text-xs tabular-nums -outline-offset-3 hover:text-primary lg:h-18 lg:pb-3 lg:text-base ${
                    index === active ? "font-bold text-primary" : "text-muted"
                  }`}
                >
                  <time dateTime={hour}>{showTime(hour, lang)}</time>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </nav>
  );
}
