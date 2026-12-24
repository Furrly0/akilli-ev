"use client";

import { BellRing } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type KeyboardEvent } from "react";
import { useHouse } from "../HouseProvider";
import type { House } from "../state";
import type { HouseTexts } from "../texts";
import { DoorScene } from "./visuals/DoorScene";

// Zil çalınca evde ne durduysa onu tek cümlede söyler
function describeVisit(house: House, t: HouseTexts["tv"]) {
  const stopped = [];
  if (house.vacuum === "running") stopped.push(t.stopped.vacuum);
  if (house.tv !== "off") stopped.push(t.stopped[house.tv]);
  return stopped.length ? t.visit.replace("{list}", stopped.join(t.and)) : t.visitQuiet;
}

// Tabletin üstündeki kapı zili: ziyaretçi burada misafir olur ve zili çalar
export function DoorbellCard({ t }: { t: HouseTexts }) {
  const { house, change } = useHouse();
  const still = useReducedMotion();
  const [visit, setVisit] = useState<"none" | "ringing" | "opened" | "ignored">("none");
  const answered = visit === "opened" || visit === "ignored";

  // "Ev kaldığı yerden sürüyor" bildirimi birkaç saniye sonra kaybolur
  useEffect(() => {
    if (!answered) return;
    const timer = setTimeout(() => setVisit("none"), 5000);
    return () => clearTimeout(timer);
  }, [answered]);

  function ring() {
    setVisit("ringing");
    change({ bell: true });
  }

  function openDoor() {
    setVisit("opened");
    change({ locked: false, bell: false });
  }

  function ignore() {
    setVisit("ignored");
    change({ bell: false });
  }

  // Esc yalnız zili susturur; kameranın odadan çıkmasını engeller
  function onKeyDown(event: KeyboardEvent) {
    if (!house.bell || event.key !== "Escape") return;
    event.stopPropagation();
    ignore();
  }

  const message = house.bell ? describeVisit(house, t.tv) : visit === "opened" ? t.tv.opened : visit === "ignored" ? t.tv.resumed : "";

  return (
    <div
      onKeyDown={onKeyDown}
      className={`mt-3 rounded-button bg-bg ${house.bell ? "p-3" : "flex items-center gap-2 pr-3"}`}
    >
      {house.bell ? (
        <motion.div
          initial={still ? false : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden rounded-small"
        >
          <DoorScene className="block w-full" />
        </motion.div>
      ) : (
        <button
          type="button"
          autoFocus={answered} // kart kapanınca odak kaybolmasın
          onClick={ring}
          className="flex min-h-11 shrink-0 items-center gap-2 rounded-button px-3 text-sm font-semibold hover:bg-secondary"
        >
          <BellRing aria-hidden="true" className="size-5 text-primary" />
          {t.tv.ring}
        </button>
      )}

      <p role="status" className={house.bell ? "mt-2 text-sm font-semibold" : "text-xs text-muted"}>
        {message}
      </p>

      {house.bell && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            autoFocus={visit === "ringing"}
            onClick={openDoor}
            className="min-h-11 rounded-button bg-primary px-3 text-sm font-semibold text-on-primary hover:bg-primary-hover"
          >
            {t.tv.open}
          </button>
          <button
            type="button"
            onClick={ignore}
            className="min-h-11 rounded-button bg-surface px-3 text-sm font-semibold hover:bg-secondary"
          >
            {t.tv.notNow}
          </button>
        </div>
      )}
    </div>
  );
}
