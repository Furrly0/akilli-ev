"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { type ReactNode, useRef } from "react";
import { type ClipTexts, SceneClip } from "@/components/day/SceneClip";

export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
  loading?: "eager";
  clip?: string; // Varsa fotoğrafın üstünde oynayan video, uzantısız: "/videolar/arac-cikiyor"
};

type Props = {
  photo: Photo;
  clipTexts: ClipTexts;
  children?: ReactNode; // Fotoğrafla birlikte büyüyüp küçülen noktalar
};

// Sahne fotoğrafı: ekrana girerken hafifçe uzaklaşıp yerine oturur.
// Hareket azaltma açıksa motion-reduce sınıfı bunu kapatır.
export function ScenePhoto({ photo, clipTexts, children }: Props) {
  const { src, alt, width, height, loading, clip } = photo;
  const frame = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1]);

  return (
    <div ref={frame} className="relative overflow-hidden rounded-card lg:rounded-frame">
      <motion.div style={{ scale }} className="motion-reduce:transform-none!">
        <Image src={src} alt={alt} width={width} height={height} loading={loading} className="w-full" />
        {children}
      </motion.div>
      {clip && <SceneClip src={clip} texts={clipTexts} scale={scale} />}
    </div>
  );
}
