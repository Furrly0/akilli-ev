"use client";

import { motion, type MotionValue } from "motion/react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Curtain } from "./Curtain";
import { DeviceVisuals } from "./devices/DeviceVisuals";
import { useHouse } from "./HouseProvider";
import { photoLamps, type RoomKey } from "./state";

// Kamera odaya yaklaşınca görünen alan: fotoğrafta (1074x756) sol, üst ve genişlik
const views: Record<RoomKey, [left: number, top: number, width: number]> = {
  living: [215, 296, 530],
  kitchen: [565, 380, 340],
  bedroom: [585, 125, 335],
  garden: [0, 376, 535],
};

// Fotoğrafı büyütür ve verilen köşeyi (sol, üst) görünen alanın köşesine getirir
export const cameraTransform = (left: number, top: number, zoom: number) =>
  `scale(${zoom}) translate(${(-left / 1074) * 100}%, ${(-top / 756) * 100}%)`;

// Evin canlı fotoğrafı: altta ışıkları kapalı ev, üstünde her lambanın kendi ışığı.
// Lambanın parlaklığı, o katmanın saydamlığıdır. children: üstteki dokunma noktaları.
type Props = {
  alt: string;
  sizes: string;
  room?: RoomKey | null; // seçilirse kamera bu odaya yaklaşır
  follow?: { transform: MotionValue<string>; zoom: number }; // gezme modu: kamera karakteri izler
  shape?: string; // görünen alanın en boy oranı
  daylight?: number; // 0 akşam, 1 gündüz (yalnız enerji sekmesi kullanır)
  eager?: boolean; // sayfanın başındaki ev hemen yüklenir
  children?: ReactNode;
};

export function HousePhoto({
  alt,
  sizes,
  room = null,
  follow,
  shape = "aspect-[1074/756]",
  daylight,
  eager = false,
  children,
}: Props) {
  const { house, wave } = useHouse();
  const [left, top, width] = room ? views[room] : [0, 0, 1074];
  const zoom = 1074 / width;
  const camera = {
    transform: follow?.transform ?? cameraTransform(left, top, zoom),
    "--zoom": follow?.zoom ?? zoom, // dokunma noktaları bununla ters küçülür, hep 44 px kalır
  };

  return (
    <div className={`dark-zone relative overflow-hidden rounded-card bg-dark lg:rounded-frame ${shape}`}>
      <motion.div
        className={`absolute inset-x-0 top-0 aspect-[1074/756] origin-top-left ${
          follow ? "" : "transition-transform duration-700 ease-in-out"
        }`}
        style={camera}
      >
        <Image src="/gorseller/ev-aksam.webp" alt={alt} fill preload={eager} sizes={sizes} className="object-cover" />
        {photoLamps.map((key, index) => (
          <Image
            key={key}
            src={`/gorseller/isik-${key}.webp`}
            alt=""
            fill
            sizes={sizes}
            className="object-cover transition-opacity duration-300 ease-out"
            style={{
              opacity: house.lamps[key] / 100,
              filter: `saturate(${100 - house.cool * 0.7}%)`,
              transitionDelay: wave ? `${index * 120}ms` : "0ms",
            }}
          />
        ))}
        <Curtain />
        {/* Gündüz: saat ilerledikçe silinir, altındaki akşam ve yanan lambalar görünür */}
        {daylight !== undefined && (
          <Image
            src="/gorseller/ev-gunduz.webp"
            alt=""
            fill
            loading="eager"
            sizes={sizes}
            className="object-cover transition-opacity duration-200"
            style={{ opacity: daylight }}
          />
        )}
        <DeviceVisuals daylight={daylight ?? 0} />
        {children}
      </motion.div>
    </div>
  );
}
