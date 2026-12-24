"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

export type Photo = { src: string; alt: string; width: number; height: number; loading?: "eager" };

// Sahne fotoğrafı: ekrana girerken hafifçe uzaklaşıp yerine oturur.
// Hareket azaltma açıksa motion-reduce sınıfı bunu kapatır.
export function ScenePhoto({ src, alt, width, height, loading }: Photo) {
  const frame = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1]);

  return (
    <div ref={frame} className="overflow-hidden rounded-card lg:rounded-frame">
      <motion.div style={{ scale }} className="motion-reduce:transform-none!">
        <Image src={src} alt={alt} width={width} height={height} loading={loading} className="w-full" />
      </motion.div>
    </div>
  );
}
