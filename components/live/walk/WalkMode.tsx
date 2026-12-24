"use client";

import { SkipForward } from "lucide-react";
import { useEffect, useRef } from "react";
import type { HouseTexts } from "../texts";
import { StopButtons } from "./StopButtons";
import { useMedia } from "./useMedia";
import { useWalk } from "./useWalk";
import { WalkPhone } from "./WalkPhone";
import { WalkStage } from "./WalkStage";

// "Evde gez": sahne, durak düğmeleri ve karakterin cep telefonu
export default function WalkMode({ t }: { t: HouseTexts }) {
  const walk = useWalk();
  const phoneSide = useMedia("(width >= 64rem)"); // geniş ekranda telefon sahnenin üstünde yüzer
  const stage = useRef<HTMLDivElement>(null);

  // Düğmeye basınca sahne ekranın altında kalıyorsa sayfa ona kayar: giriş gösterisi kaçmasın
  useEffect(() => {
    stage.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <div className="grid grid-cols-1 gap-3 lg:relative">
      <div ref={stage} className="sticky top-18 z-10 min-w-0 scroll-mt-24 scroll-mb-4 md:relative md:top-0">
        <WalkStage t={t} walk={walk} phoneSide={phoneSide} sizes="(min-width: 1024px) 2148px, 330vw" />
        {walk.phone !== "hand" && (
          <button
            type="button"
            onClick={walk.skip}
            className="dark-zone absolute right-3 bottom-3 flex min-h-11 items-center gap-2 rounded-button bg-dark/80 px-4 font-semibold text-on-dark hover:bg-dark"
          >
            {t.walk.skip}
            <SkipForward aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>

      <StopButtons t={t} walk={walk} />

      {/* Geniş ekranda birinci satırın, yani sahnenin üstünde yüzer: üstten ve alttan %4 boşluk */}
      {walk.phone === "hand" ? (
        <WalkPhone
          t={t}
          walk={walk}
          className="w-full max-md:**:scroll-mt-[calc(72vw+4.5rem)] md:mx-auto md:h-160 md:w-85 lg:absolute lg:inset-y-[4%] lg:right-4 lg:z-10 lg:row-start-1 lg:row-end-2 lg:h-auto lg:w-80 xl:w-85"
        />
      ) : (
        // Dar ekranda telefonun yeri baştan ayrılır, sayfa sonradan aşağı kaymaz
        <div aria-hidden="true" className="h-160 w-full rounded-frame border-2 border-dashed border-secondary md:mx-auto md:w-85 lg:hidden" />
      )}
    </div>
  );
}
