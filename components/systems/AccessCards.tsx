"use client";

import { CameraOff, Lock, LockOpen, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/Button";
import type { View } from "./home";
import { Switch } from "./Switch";
import type { PanelTexts } from "./texts";

// Kapı, kamera ve ziyaretçi kartlarının ortak çerçevesi.
// denied doluysa kartın içi yerine kilit simgesi ve nedeni görünür.
function Card(props: { title: string; denied?: string; className: string; children: ReactNode }) {
  const { title, denied, className, children } = props;
  return (
    <section
      className={`col-span-full flex flex-col rounded-card bg-surface p-5 text-text sm:p-6 [&_:focus-visible]:outline-primary ${className}`}
    >
      <h3 className="text-xl font-semibold">{title}</h3>
      {denied ? (
        <div className="mt-4 flex flex-1 flex-col items-start justify-center gap-4 rounded-button bg-secondary p-5">
          <Lock aria-hidden="true" className="size-8" />
          <p>{denied}</p>
        </div>
      ) : (
        children
      )}
    </section>
  );
}

type DoorProps = { t: PanelTexts["door"]; view: View; locked: boolean; onChange: (locked: boolean) => void };

export function DoorCard({ t, view, locked, onChange }: DoorProps) {
  // Tarayıcının kendi penceresi: Esc ile kapanır, odağı düğmeye geri verir
  const dialog = useRef<HTMLDialogElement>(null);
  const Icon = locked ? Lock : LockOpen;

  function unlock() {
    onChange(false);
    dialog.current?.close();
  }

  return (
    <Card title={t.title} denied={view === "guest" ? t.denied : undefined} className="md:col-span-4 lg:col-span-3">
      <Icon aria-hidden="true" strokeWidth={1.5} className="mt-6 size-16 text-primary" />
      <p className="mt-4 font-heading text-3xl font-semibold">{locked ? t.locked : t.unlocked}</p>
      <p className="mb-6 mt-2 text-sm text-muted">{t.text}</p>
      <div className="mt-auto grid">
        <Button
          variant={locked ? "secondary" : "primary"}
          onClick={() => (locked ? dialog.current?.showModal() : onChange(true))}
        >
          {locked ? t.unlock : t.lock}
        </Button>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="door-question"
        className="m-auto w-[min(100%-2.5rem,28rem)] rounded-frame bg-surface p-6 text-text backdrop:bg-dark/80 sm:p-8"
      >
        <h4 id="door-question" className="font-heading text-3xl font-semibold leading-tight">
          {t.question}
        </h4>
        <p className="mt-3 text-muted">{t.warning}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => dialog.current?.close()}>
            {t.cancel}
          </Button>
          <Button onClick={unlock}>{t.confirm}</Button>
        </div>
      </dialog>
    </Card>
  );
}

export function CameraCard({ t, view, dark }: { t: PanelTexts; view: View; dark: boolean }) {
  const [on, setOn] = useState(true);
  const { camera } = t;

  return (
    <Card title={camera.title} denied={view === "guest" ? camera.denied : undefined} className="md:col-span-4 lg:col-span-5">
      <div className="relative my-4 aspect-video flex-1 overflow-hidden rounded-button bg-dark text-on-dark">
        {on ? (
          <>
            <Image
              src="/gorseller/sistem-kamera.webp"
              alt={camera.alt}
              width={928}
              height={522}
              className="absolute inset-0 size-full object-cover"
            />
            {/* Akşam senaryolarında bahçe de kararır */}
            <div className={`absolute inset-0 bg-dark transition-opacity duration-700 ${dark ? "opacity-70" : "opacity-0"}`} />
            <p className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-dark px-3 py-1 text-sm font-semibold">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
              {camera.live}
            </p>
          </>
        ) : (
          <p className="flex size-full flex-col items-center justify-center gap-3 font-semibold">
            <CameraOff aria-hidden="true" strokeWidth={1.5} className="size-10" />
            {camera.off}
          </p>
        )}
      </div>
      <Switch label={camera.switch} on={on} stateText={on ? t.on : t.off} onChange={setOn} />
    </Card>
  );
}

// Kurgusal plakalar: serbest yazı alanı yok, böylece gerçek plaka girilemez
const plates = ["HANEA 101", "HANEA 202", "HANEA 303"];

export function VisitorCard({ t, view }: { t: PanelTexts["visitor"]; view: View }) {
  const [passes, setPasses] = useState([{ plate: plates[0], time: "18:30" }]);
  const listTitle = useRef<HTMLHeadingElement>(null);

  // Aynı plakaya yeniden izin verilirse eski satırın yerine yenisi gelir
  function addPass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const pass = { plate: String(form.get("plate")), time: String(form.get("time")) };
    setPasses([...passes.filter((item) => item.plate !== pass.plate), pass]);
  }

  // Satır silinince düğmesi de gider; klavye odağı kaybolmasın diye liste başlığına geçer
  function removePass(plate: string) {
    setPasses(passes.filter((item) => item.plate !== plate));
    listTitle.current?.focus();
  }

  const field = "mt-1 block h-12 w-full rounded-button border border-muted bg-surface px-3 font-normal";

  return (
    <Card title={t.title} denied={view === "owner" ? undefined : t.denied} className="lg:col-span-4">
      <p className="mt-2 text-sm text-muted">{t.text}</p>
      <form onSubmit={addPass} className="mt-4 grid grid-cols-2 gap-3 text-sm font-semibold">
        <label>
          {t.plate}
          <select name="plate" defaultValue={plates[1]} className={field}>
            {plates.map((plate) => (
              <option key={plate}>{plate}</option>
            ))}
          </select>
        </label>
        <label>
          {t.time}
          <input type="time" name="time" required defaultValue="21:00" className={field} />
        </label>
        <div className="col-span-full grid text-base">
          <Button type="submit">{t.add}</Button>
        </div>
      </form>

      <div aria-live="polite" className="mt-4">
        <h4 ref={listTitle} tabIndex={-1} className="text-sm font-semibold">
          {t.list}
        </h4>
        {passes.length === 0 && <p className="py-2.5 text-sm">{t.empty}</p>}
        <ul className="divide-y divide-secondary">
          {passes.map(({ plate, time }) => (
            <li key={plate} className="flex items-center gap-3">
              <span className="font-semibold">{plate}</span>
              <span className="ml-auto text-sm">{t.until.replace("{time}", time)}</span>
              <button
                type="button"
                aria-label={`${t.remove}: ${plate}`}
                onClick={() => removePass(plate)}
                className="flex size-11 items-center justify-center rounded-button transition-colors hover:bg-secondary"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
