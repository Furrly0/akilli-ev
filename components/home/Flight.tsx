import { motion, type MotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import styles from "@/components/home/HouseTour.module.css";
import { SiteAerial } from "@/components/SiteAerial";
import { afterLoad, clipsAllowed } from "@/lib/clips";
import type { Lang } from "@/lib/languages";

// Yukarıdan eve uçuş: video kendi kendine oynamaz, kaydırdıkça kare kare ilerler.
// progress: 0 iken yukarıdayız, 1 iken evin önündeyiz.
export function Flight({ progress, lang }: { progress: MotionValue<number>; lang: Lang }) {
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef(0);
  const [src, setSrc] = useState<string>();
  const [ready, setReady] = useState(false);
  const [left, setLeft] = useState(false); // açılıştan ayrıldık mı

  // Baştaki ve sondaki küçük pay, videonun altındaki fotoğrafa yumuşak geçiş içindir
  const clipTime = useTransform(progress, [0.03, 0.95], [0, 1]);
  const opacity = useTransform(progress, [0, 0.03, 0.96, 1], [0, 1, 1, 0]);
  const visibility = useTransform(opacity, (value) => (value > 0 ? "visible" : "hidden"));
  // Dar ekranda önce fotoğrafın ortası (kapı), sonunda sağı (ev) görünür. Son değer .film ile aynı hizadır
  const objectPosition = useTransform(progress, [0.45, 0.95], ["50% 50%", "100% 20%"]);
  // Video hazır değilse yukarıdan fotoğraf yavaşça silinir, altından ev görünür
  const aerialOpacity = useTransform(progress, [0.35, 0.65], [1, 0]);

  // Video sayfa yüklendikten sonra ya da ilk kaydırmada, bütün olarak iner: her kareye beklemeden gidilir
  useEffect(() => {
    if (!clipsAllowed()) return;
    const request = new AbortController();
    let started = false;
    let url = "";

    async function load() {
      if (started) return;
      started = true;
      const small = window.matchMedia("(width < 48rem)").matches;
      try {
        const response = await fetch(`/video/ana/ucus${small ? "-kucuk" : ""}.mp4`, { signal: request.signal });
        if (!response.ok) return;
        const file = await response.blob();
        if (request.signal.aborted) return;
        url = URL.createObjectURL(file);
        setSrc(url);
      } catch {
        // İnmezse fotoğraflar uçuşun yerini tutar
      }
    }

    const cancelWait = afterLoad(load);
    window.addEventListener("scroll", load, { once: true, passive: true });
    return () => {
      cancelWait();
      window.removeEventListener("scroll", load);
      request.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  // Videoyu kaydırmanın gösterdiği ana götürür. Önceki arama sürüyorsa bekler,
  // bitince onSeeked yeniden çağırır; böylece aramalar birikmez, yalnız son yere gidilir.
  function seek() {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const clip = video.current;
      if (!clip || !clip.duration || clip.seeking) return;
      const time = clipTime.get() * (clip.duration - 0.05);
      if (Math.abs(clip.currentTime - time) > 0.02) clip.currentTime = time;
    });
  }
  useMotionValueEvent(progress, "change", (value) => {
    seek();
    setLeft(value > 0.03 && clipsAllowed());
  });

  // iPhone, bir kez oynatılmayan videonun karelerini göstermez: başlatıp hemen durdururuz
  function wakeUp() {
    const clip = video.current;
    clip?.play().then(() => clip.pause(), () => {});
  }

  return (
    <div className={styles.flight}>
      {/* inert: uçuş başlayınca videonun altında kalan düğmeye klavyeyle gelinmez */}
      <motion.div className={styles.aerial} style={{ opacity: aerialOpacity }} inert={left}>
        <SiteAerial lang={lang} priority className="size-full" />
      </motion.div>
      <motion.div className={`pointer-events-none ${styles.flightClip}`} style={{ opacity, visibility }}>
        <motion.video
          ref={video}
          src={src}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onLoadedMetadata={wakeUp}
          onLoadedData={() => {
            setReady(true);
            seek();
          }}
          onPause={seek}
          onSeeked={seek}
          style={{ objectPosition }}
          className={`size-full object-cover transition-opacity duration-500 ${ready ? "" : "opacity-0"}`}
        />
      </motion.div>
    </div>
  );
}
