"use client";

import { Cat, MoveHorizontal } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import sensorTexts from "@/content/live/sensor.json";
import type { Lang } from "@/lib/i18n";
import { Choice } from "./Choice";
import { passSeconds, SensorView, type Visitor } from "./SensorView";

// "&" iki dilin bütün anahtarlarını ister: birinde eksik kalırsa TypeScript hata verir
type SensorTexts = typeof sensorTexts.tr & typeof sensorTexts.en;
const texts: Record<Lang, SensorTexts> = sensorTexts;

const waitSeconds = { short: 3, long: 6 }; // gösterimdeki bekleme süresi
type Wait = keyof typeof waitSeconds;

const photoSizes = "(min-width: 1280px) 894px, (min-width: 1024px) 72vw, 92vw";
const slide = "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";
const chip = "absolute top-2 rounded-full bg-dark/80 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-on-dark lg:top-4 lg:text-sm";

export function SensorEye({ lang }: { lang: Lang }) {
  const t = texts[lang];
  const reducedMotion = useReducedMotion();

  const [split, setSplit] = useState(45); // ayracın yeri (%): solu sizin, sağı sensörün gördüğü
  const [dragging, setDragging] = useState(false); // sürüklerken geçiş yok, düğmeyle kayarak gider
  const [who, setWho] = useState<Visitor>("person"); // seçili olan
  const [visitor, setVisitor] = useState<Visitor | null>(null); // en son geçen
  const [passing, setPassing] = useState(false);
  const [run, setRun] = useState(0); // kaçıncı geçiş
  const [wait, setWait] = useState<Wait>("short");
  const [left, setLeft] = useState(0); // ışığın sönmesine kalan süre (sn)

  const total = waitSeconds[wait];
  const lit = left > 0;
  const personMoving = passing && visitor === "person";

  function pass() {
    setVisitor(who);
    setPassing(true);
    setRun(run + 1);
  }

  function changeWait(next: Wait) {
    setWait(next);
    if (lit) setLeft(waitSeconds[next]);
  }

  // Geçiş: insan ikinci bölgeye girince ışık yanar; kedi ışığı hiç yakmaz
  useEffect(() => {
    if (!passing) return;
    const detect = setTimeout(() => {
      if (visitor === "person") setLeft(total);
    }, 500);
    const stop = setTimeout(() => setPassing(false), passSeconds * 1000);
    return () => {
      clearTimeout(detect);
      clearTimeout(stop);
    };
  }, [passing, run, visitor, total]);

  // Geri sayım: kişi durunca başlar. Azaltılmış harekette çubuk saniyede bir iner.
  useEffect(() => {
    if (left <= 0 || personMoving) return;
    const step = reducedMotion ? 1 : 0.1;
    const timer = setTimeout(() => setLeft(Math.max(0, left - step)), step * 1000);
    return () => clearTimeout(timer);
  }, [left, personMoving, reducedMotion]);

  let status = t.status.start;
  if (passing) status = visitor === "cat" ? t.status.catPassing : t.status.personPassing;
  else if (lit) status = t.status.waiting;
  else if (visitor) status = visitor === "cat" ? t.status.catDone : t.status.personDone;

  const move = dragging ? "" : slide;

  return (
    <section aria-labelledby="sensor-title" className="container-site py-12 lg:py-16">
      <div className="grid gap-4 lg:grid-cols-2 lg:items-end">
        <h2 id="sensor-title" className="text-4xl font-semibold tracking-tight md:text-6xl">
          {t.title}
        </h2>
        <p className="max-w-lg text-lg text-muted">{t.text}</p>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-9">
          <div className="dark-zone relative aspect-video overflow-hidden rounded-card bg-dark has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary lg:rounded-frame">
            {/* Sizin gördüğünüz: karanlık fotoğrafın üstünde aydınlık olan belirir */}
            <Image src="/gorseller/koridor-karanlik.webp" alt={t.photoAlt} fill sizes={photoSizes} className="object-cover" />
            <Image
              src="/gorseller/koridor-aydinlik.webp"
              alt=""
              fill
              sizes={photoSizes}
              className={`object-cover transition-opacity duration-275 ${lit ? "" : "opacity-0"}`}
            />
            {/* Sensörün üstündeki küçük ışık: hareketi fark edince amber olur */}
            <span
              className={`absolute top-[24.4%] left-[18.2%] size-2 -translate-1/2 rounded-full bg-accent ring-4 ring-accent/40 transition-opacity duration-200 lg:size-3 lg:ring-8 ${
                lit ? "" : "opacity-0"
              }`}
            />
            {passing && visitor === "cat" && (
              <motion.div
                key={run}
                initial={{ x: "27%", opacity: 0 }}
                animate={reducedMotion ? { x: "-15%", opacity: 1 } : { x: ["27%", "-15%"], opacity: [0, 1, 1, 0] }}
                transition={reducedMotion ? { duration: 0 } : { duration: passSeconds, ease: "linear" }}
                className="absolute inset-0"
              >
                <span className="absolute bottom-[3%] left-1/2 grid size-8 -translate-x-1/2 place-items-center rounded-full bg-surface text-text lg:size-12">
                  <Cat aria-hidden="true" className="size-5 lg:size-7" />
                </span>
              </motion.div>
            )}
            <span aria-hidden="true" className={`${chip} left-2 lg:left-4`}>
              {t.eyeLabel}
            </span>

            {/* Sensörün gördüğü: dış kutu sağa kayar, içi ters yöne kayıp yerinde kalır */}
            <div aria-hidden="true" className={`absolute inset-0 overflow-hidden ${move}`} style={{ transform: `translateX(${split}%)` }}>
              <div className={`absolute inset-0 ${move}`} style={{ transform: `translateX(${-split}%)` }}>
                <SensorView passing={passing ? visitor : null} run={run} />
                <span className={`${chip} right-2 lg:right-4`}>{t.sensorLabel}</span>
              </div>
            </div>

            {/* Ayraç çizgisi ve tutacağı */}
            <div aria-hidden="true" className={`absolute inset-0 ${move}`} style={{ transform: `translateX(${split}%)` }}>
              <span className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-surface" />
              <span className="absolute top-1/2 left-0 grid size-11 -translate-1/2 place-items-center rounded-full bg-surface text-text shadow-card">
                <MoveHorizontal className="size-5" />
              </span>
            </div>
            {/* Asıl kontrol tarayıcının kendi sürgüsü: fare, parmak ve ok tuşlarıyla çalışır */}
            <input
              type="range"
              min={0}
              max={100}
              value={split}
              aria-label={t.divider}
              aria-valuetext={t.dividerValue.replace("{n}", String(split))}
              onPointerDown={() => setDragging(true)}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
              onChange={(event) => setSplit(Number(event.target.value))}
              className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
            />
          </div>

          {/* Durum cümlesi ve ışığın sönmesine kalan süre */}
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-secondary">
            <div className="h-full origin-left bg-accent" style={{ transform: `scaleX(${left / total})` }} />
          </div>
          <div className="mt-2 flex min-h-12 justify-between gap-4 font-semibold">
            <p aria-live="polite">{status}</p>
            <span aria-hidden="true" className="shrink-0 tabular-nums">
              {lit && t.seconds.replace("{n}", String(Math.ceil(left)))}
            </span>
          </div>
        </div>

        <div className="grid content-start gap-3 lg:col-span-3 lg:gap-6">
          <Choice
            label={t.view}
            options={[
              { key: "eye", text: t.eye },
              { key: "sensor", text: t.sensor },
            ]}
            value={split === 100 ? "eye" : split === 0 ? "sensor" : null}
            onChange={(key) => setSplit(key === "eye" ? 100 : 0)}
          />
          <div className="grid grid-cols-[1fr_auto] items-end gap-2 lg:grid-cols-1">
            <Choice
              label={t.who}
              options={[
                { key: "person", text: t.person },
                { key: "cat", text: t.cat },
              ]}
              value={who}
              onChange={setWho}
            />
            <Button onClick={pass}>{t.pass}</Button>
          </div>
          <div>
            <Choice
              label={t.wait}
              options={[
                { key: "short", text: t.short },
                { key: "long", text: t.long },
              ]}
              value={wait}
              onChange={changeWait}
            />
            <p className="mt-1.5 text-sm text-muted">{t.demo.replace("{n}", String(total))}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
