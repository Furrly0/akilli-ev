"use client";

import { Pause, Play } from "lucide-react";
import { useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import aerialTexts from "@/content/aerial.json";
import { afterLoad, clipsAllowed } from "@/lib/clips";
import type { Lang } from "@/lib/languages";

type Props = {
  lang: Lang;
  className?: string; // kutunun ölçüsü ve köşesi, örn. "aspect-video rounded-card"
  priority?: boolean; // sayfanın ilk ekranındaysa fotoğraf önce iner
};

// Hanea Evleri yukarıdan. Fotoğrafın üstünde sessiz video bir kez oynar: araba otoparktan çıkıp yoldan gider.
export function SiteAerial({ lang, className = "", priority = false }: Props) {
  const t = aerialTexts[lang];
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const seen = useInView(video, { once: true, amount: 0.5 });

  // Tarayıcı kendiliğinden oynatmaya izin vermezse fotoğraf kalır
  const play = () => video.current?.play().catch(() => {});

  useEffect(() => {
    if (seen && clipsAllowed()) return afterLoad(play);
  }, [seen]);

  const Icon = playing ? Pause : Play;
  return (
    <div className={`relative overflow-hidden bg-dark ${className}`}>
      <Image
        src="/gorseller/site-kapali.webp"
        alt={t.alt}
        width={1344}
        height={756}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? "sync" : "async"} // ilk ekranda yazıyla birlikte görünsün
        className="size-full object-cover"
      />
      <video
        ref={video}
        src="/video/ana/araba.mp4"
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        className="absolute inset-0 size-full object-cover"
      />
      {/* Biten video play() ile kendiliğinden baştan başlar */}
      <button
        type="button"
        onClick={() => (playing ? video.current?.pause() : play())}
        aria-label={playing ? t.pause : t.play}
        className="absolute right-3 bottom-3 flex size-11 items-center justify-center rounded-button bg-surface text-text shadow-card hover:bg-secondary noscript:hidden lg:right-6 lg:bottom-6"
      >
        <Icon aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
