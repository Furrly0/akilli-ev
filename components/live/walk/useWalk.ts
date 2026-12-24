"use client";

import { animate, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useHouse } from "../HouseProvider";
import { lampKeys, type LampKey } from "../state";
import {
  distance, findPath, heightAt, outside, places, stopFacing, stopRoom, zoneAt, zoneLamps,
  type Place, type Zone,
} from "./floor";
import type { Phone, Stop, Walk } from "./types";

// Karakterin resimleri: ilk üçü 32 karelik sayfa, sonuncusu koltukta oturan tek kare
export const sheets = {
  empty: "/gorseller/karakter/yuru-bos.webp",
  phone: "/gorseller/karakter/yuru-telefon.webp",
  stand: "/gorseller/karakter/telefon-al.webp",
  seat: "/gorseller/karakter/oturan.webp",
};

export const takeSeconds = 2.2; // telefonu cebinden çıkarma süresi
const turnSeconds = 1.375; // bir tur (iki adım) kaç saniye
const feetTogether = 0.09; // turun ayakları yan yana olan yeri; yarım tur sonra yine öyle
const lampLevel = 70; // modun yaktığı lambanın parlaklığı

function loadSheet(src: string) {
  const image = new Image();
  image.src = src;
  return image.decode();
}

export function useWalk() {
  const { house, change } = useHouse();
  const reducedMotion = useReducedMotion();

  const [ready, setReady] = useState(false); // kare sayfaları indi mi
  const [at, setAt] = useState<Stop>("entrance");
  const [going, setGoing] = useState<Stop | null>(null);
  const [phone, setPhone] = useState<Phone>("pocket");
  const [zone, setZone] = useState<Zone | null>(null);
  const [lightsFollow, setLightsFollow] = useState(true);

  // Her karede değişenler: sayfa yeniden çizilmeden karakteri ve kamerayı yürütür
  const x = useMotionValue(outside.x);
  const y = useMotionValue(outside.y);
  const facing = useMotionValue(-1); // 1 sağa, -1 sola bakar
  const turns = useMotionValue(feetTogether); // yürünen yol, tur sayısı olarak

  const side = useRef(-1); // baktığı yön
  const steps = useRef<AnimationPlaybackControls>(undefined); // süren yürüyüş
  const near = useRef<Place[]>(["entrance"]); // şu anki yerden düz yürünebilen yerler
  const lit = useRef(new Set<LampKey>()); // bu modun yaktığı lambalar

  function turnTo(next: number) {
    if (side.current === next) return;
    side.current = next;
    animate(facing, next, { duration: reducedMotion ? 0 : 0.18 });
  }

  function arrive(stop: Stop) {
    near.current = [stop];
    turnTo(stopFacing[stop] ?? side.current);
    setZone(zoneAt(places[stop].x));
    setAt(stop);
    setGoing(null);
    setPhone((now) => (now === "pocket" ? "taking" : now));
  }

  function walkTo(stop: Stop) {
    const path = findPath({ x: x.get(), y: y.get() }, near.current, stop);
    if (!path) return;
    const points = [{ x: x.get(), y: y.get() }, ...path.map((place) => places[place])];

    // Her köşenin yoldaki yeri, tur olarak: bir tur, karakterin boyunun 0,85 katı yol
    const marks = [0];
    for (let i = 1; i < points.length; i++) {
      const height = heightAt((points[i].y + points[i - 1].y) / 2);
      marks.push(marks[i - 1] + distance(points[i - 1], points[i]) / (0.85 * height));
    }
    const total = marks[marks.length - 1];

    // Adım, ayaklar yan yanayken bitsin: tur sayısı en yakın yarıma yuvarlanır
    const start = turns.get();
    const end = Math.round((start + total - feetTogether) * 2) / 2 + feetTogether;
    const walked = Math.max(end - start, total / 2);

    const firstNear = near.current;
    const speed = Math.min(1.5, Math.max(1, total / 3)); // uzak hedefe biraz hızlı yürür
    setGoing(stop);
    steps.current = animate(0, total, {
      duration: (total * turnSeconds) / speed,
      ease: [0.3, 0.2, 0.7, 0.8], // yumuşak başlar, yumuşak durur
      onUpdate: (now) => {
        const leg = Math.max(1, marks.findIndex((mark) => mark >= now));
        const [from, to] = [points[leg - 1], points[leg]];
        const part = (now - marks[leg - 1]) / (marks[leg] - marks[leg - 1] || 1);
        x.set(from.x + (to.x - from.x) * part);
        y.set(from.y + (to.y - from.y) * part);
        turns.set(start + (now / total) * walked);
        turnTo(to.x >= from.x ? 1 : -1);
        near.current = leg === 1 ? firstNear : [path[leg - 2], path[leg - 1]];
        setZone(zoneAt(x.get()));
      },
      onComplete: () => arrive(stop),
    });
  }

  function goTo(stop: Stop, now = false) {
    steps.current?.stop();
    setPhone("hand");
    if (now || stop === (going ?? at) || reducedMotion) {
      x.set(places[stop].x);
      y.set(places[stop].y);
      arrive(stop);
    } else {
      walkTo(stop);
    }
  }

  // Resimler inince gösteri başlar; ziyaretçi daha önce bir yere bastıysa ona karışmaz
  const enter = useEffectEvent(() => {
    setReady(true);
    if (phone !== "pocket" || going) return;
    if (reducedMotion) goTo("panel", true);
    else walkTo("panel");
  });
  useEffect(() => {
    let open = true;
    Promise.allSettled(Object.values(sheets).map(loadSheet)).then(() => open && enter());
    return () => {
      open = false;
      steps.current?.stop();
    };
  }, []);

  // Telefon cebinden çıkınca elinde kalır
  useEffect(() => {
    if (phone !== "taking") return;
    const timer = setTimeout(() => setPhone("hand"), takeSeconds * 1000);
    return () => clearTimeout(timer);
  }, [phone]);

  // Işıklar onu izler: yalnız sönük lambayı yakar, çıkınca da yalnız kendi yaktığını söndürür.
  // Ziyaretçi parlaklığı değiştirdiyse lamba artık onundur.
  const lightOnly = useEffectEvent((wanted: LampKey[]) => {
    const lamps = { ...house.lamps };
    for (const key of lit.current) {
      if (wanted.includes(key)) continue;
      if (lightsFollow && lamps[key] === lampLevel) lamps[key] = 0;
      lit.current.delete(key);
    }
    for (const key of wanted) {
      if (lamps[key] > 0 || lit.current.has(key)) continue;
      lamps[key] = lampLevel;
      lit.current.add(key);
    }
    if (lampKeys.some((key) => lamps[key] !== house.lamps[key])) change({ lamps });
  });
  useEffect(() => {
    if (zone) lightOnly(lightsFollow ? zoneLamps[zone] : []);
  }, [zone, lightsFollow]);
  useEffect(() => () => lightOnly([]), []); // moddan çıkınca kendi yaktıklarını söndürür

  const walk: Walk = {
    at,
    going,
    room: stopRoom[at],
    phone,
    lightsFollow,
    goTo,
    skip: () => goTo("panel", true),
    setLightsFollow,
  };
  return { ...walk, ready, position: { x, y, facing, turns } };
}
