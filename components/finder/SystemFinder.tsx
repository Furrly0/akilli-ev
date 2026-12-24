"use client";

import { useState } from "react";
import { DeviceList } from "./DeviceList";
import { Questions } from "./Questions";
import type { Choices } from "./rules";
import type { FinderTexts } from "./texts";

// Evime uygun sistem: solda üç soru, sağda seçimlere göre değişen cihaz listesi
export function SystemFinder({ t, contactHref }: { t: FinderTexts; contactHref: string }) {
  const [choices, setChoices] = useState<Choices>({ rooms: 3, systems: ["isik", "guvenlik"], home: "daire" });

  return (
    <section id="evime-uygun" className="container-site scroll-mt-24 pb-24 pt-10 lg:pb-32 lg:pt-12">
      <h2 className="text-[2.75rem] font-semibold leading-none tracking-tight md:text-7xl">{t.title}</h2>
      <p className="mt-5 max-w-xl text-lg text-muted">{t.text}</p>

      <div className="mt-12 grid items-start gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-6">
        {/* Liste uzayınca sorular ekranda kalır */}
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:pr-8 xl:pr-14">
          <Questions t={t} choices={choices} onChange={(change) => setChoices({ ...choices, ...change })} />
        </div>
        <div className="lg:col-span-7">
          <DeviceList t={t} choices={choices} contactHref={contactHref} />
        </div>
      </div>
    </section>
  );
}
