import { motion, type MotionValue, useTransform } from "motion/react";
import Image from "next/image";
import styles from "@/components/home/HouseTour.module.css";

// Evin ön duvarı: açık ev fotoğrafının üstünde, aynı kadrajın kapalı hâli durur.
// Kaydırınca duvar ortadan ikiye ayrılır ve iki yarım yanlara çekilir.
// Ölçüler fotoğrafın soldan ve üstten yüzdesidir.
const wall = "polygon(39.6% 20.6%, 88.5% 13.4%, 88% 85.5%, 86% 84%, 37% 66.5%, 35.7% 65%, 35.7% 38%, 39.6% 38%)";
// Sol yarımda 1,2 birimlik pay var: orada duvarın kalınlığı görünür
const leftHalf = "polygon(0% 0%, 60.6% 0%, 60.6% 100%, 0% 100%)";
const rightHalf = "polygon(59.4% 0%, 100% 0%, 100% 100%, 59.4% 100%)";

// Fotoğrafın kaçış noktası: duvarın üst ve alt çizgisi uzatılınca burada buluşur.
// Yarımlar bu noktaya göre küçülüp büyüyünce perspektif bozulmadan kayar.
const vanishingPoint = "-50% 35.8%";

// open: 0 iken duvar kapalı, 1 iken tamamen açık
export function FrontWall({ open }: { open: MotionValue<number> }) {
  const leftScale = useTransform(open, [0, 1], [1, 0.76]);
  const rightScale = useTransform(open, [0, 1], [1, 1.28]);
  const edge = useTransform(open, [0, 0.05], [0, 1]); // duvarın kalınlığı yalnız açılırken görünür
  const halves = [
    { clipPath: leftHalf, scale: leftScale },
    { clipPath: rightHalf, scale: rightScale },
  ];

  return (
    <div aria-hidden="true" className={styles.wall} style={{ clipPath: wall }}>
      {halves.map(({ clipPath, scale }) => (
        <motion.div
          key={clipPath}
          className="absolute inset-0"
          style={{ clipPath, scale, transformOrigin: vanishingPoint }}
        >
          {/* eager: duvar önceden yüklenir, yoksa ev bir an açık görünür */}
          <Image src="/gorseller/ev-kapali.webp" width={1344} height={756} alt="" loading="eager" className="w-full" />
          {clipPath === leftHalf && (
            <motion.span className="absolute inset-y-0 left-[59.4%] w-[1.2%] bg-bg brightness-85" style={{ opacity: edge }} />
          )}
        </motion.div>
      ))}
    </div>
  );
}
