"use client";

import { Pause, Play } from "lucide-react";
import { type MotionValue, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

export type ClipTexts = { play: string; pause: string };
type Props = {
  src: string;
  texts: ClipTexts;
  scale: MotionValue<number>; // Fotoğrafın büyüklüğü: video onunla birlikte küçülür, düğme sabit kalır
};

// Fotoğrafın üstünde oynayan sessiz video. Ekrana gelince iner, bir kez oynar ve son karede durur.
// Hareket azaltma açıksa kendiliğinden oynamaz: altındaki fotoğraf görünür, isteyen düğmeyle başlatır.
export function SceneClip({ src, texts, scale }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const seen = useInView(video, { once: true, amount: 0.5 });
  const reduceMotion = useReducedMotion();

  // Tarayıcı kendiliğinden oynatmaya izin vermezse fotoğraf kalır
  useEffect(() => {
    if (seen && !reduceMotion) video.current?.play().catch(() => {});
  }, [seen, reduceMotion]);

  function toggle() {
    if (playing) video.current?.pause();
    else video.current?.play().catch(() => {});
  }

  const Icon = playing ? Pause : Play;
  return (
    <>
      <motion.video
        ref={video}
        style={{ scale }}
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        className="absolute inset-0 size-full object-cover motion-reduce:transform-none!"
      >
        <source src={`${src}.webm`} type="video/webm" />
        <source src={`${src}.mp4`} type="video/mp4" />
      </motion.video>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? texts.pause : texts.play}
        className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-button bg-surface text-text shadow-card hover:bg-secondary"
      >
        <Icon aria-hidden="true" className="size-5" />
      </button>
    </>
  );
}
