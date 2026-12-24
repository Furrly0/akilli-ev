"use client";

import { X } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useHouse } from "../HouseProvider";
import type { HouseTexts } from "../texts";
import { usePopup } from "./usePopup";

// Bahçe kamerasının tablette büyüyen küçük görüntüsü
export function CameraView({ t }: { t: HouseTexts }) {
  const { change } = useHouse();
  const close = () => change({ camera: false });
  const closeButton = usePopup(close);

  return (
    <motion.div
      role="group"
      aria-label={t.security.spots.camera}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="relative aspect-video overflow-hidden rounded-card bg-dark"
    >
      <Image src="/gorseller/sistem-kamera.webp" alt={t.security.cameraAlt} fill sizes="360px" className="object-cover" />
      <button
        ref={closeButton}
        type="button"
        onClick={close}
        className="absolute top-2 right-2 flex min-h-11 items-center gap-1 rounded-button bg-surface px-3 font-semibold hover:bg-secondary"
      >
        <X aria-hidden="true" className="size-5" />
        {t.security.close}
      </button>
    </motion.div>
  );
}
