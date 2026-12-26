"use client";

import { animate, motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useEffectEvent, type ReactNode } from "react";
import { useHouse } from "../../HouseProvider";
import { floorTilt, routes, tours, type RobotKey, type Route } from "./robotPaths";

// Ölçek ve dönüş, çizimin 0,0 noktasına (robotun yere değdiği yer) göre yapılır
const fromGround = { transformBox: "view-box", originX: "0px", originY: "0px" } as const;

// Salon ışığının bitip mutfağınkinin başladığı yer (x)
const lightEdge = [570, 640];

type Props = {
  robot: RobotKey;
  route?: Route; // başka bir fotoğraftaki yolu (gezintideki bahçe)
  waiting?: boolean; // çalışırken olduğu yerde beklesin mi (kapı zili)
  turns?: boolean; // gittiği yöne dönsün mü (yuvarlak süpürgede gerekmez)
  trailWidth: number;
  light: [left: number, right: number]; // yolun sol ve sağ yanındaki ışık (0-1)
  children: ReactNode; // robotun çizimi
};

// Yolunda gezen robot ve arkasında bıraktığı iz
export function Robot({ robot, route = routes[robot], waiting = false, turns = false, trailWidth, light, children }: Props) {
  const { house, change } = useHouse();
  const reducedMotion = useReducedMotion();
  const { progress, cleaned, trailOpacity } = tours[robot];
  const command = house[robot];

  const x = useTransform(progress, route.times, route.x);
  const y = useTransform(progress, route.times, route.y);
  const scale = useTransform(progress, route.times, route.scale);

  // Robot karanlık odaya girince kararır; çizimler bu değeri --shade adıyla okur
  const shade = useTransform(x, lightEdge, light.map((level) => (1 - level) * 0.6));

  const place = { x, y, scale, "--shade": shade, ...fromGround };

  // 1 sağa, -1 sola bakar. Yuvaya geri giderken yön ters çevrilir.
  const facing = useSpring(1, { stiffness: 260, damping: 28 });
  useMotionValueEvent(progress, "change", (now) => {
    cleaned.set(Math.max(cleaned.get(), now));
    if (!turns || now === 0 || now === 1) return;
    const corner = route.times.findIndex((time) => time >= now);
    const forward = now >= (progress.getPrevious() ?? 0);
    const goesRight = route.x[corner] > route.x[corner - 1];
    facing.set(goesRight === forward ? 1 : -1);
  });

  const finish = useEffectEvent(() => change({ [robot]: "dock" }));

  // Çalış: kalan yolu yürü. Dönen animasyon, komut değişince durur; yeri progress'te kalır.
  useEffect(() => {
    if (command !== "running" || waiting) return;
    if (progress.get() === 0 || progress.get() === 1) {
      progress.jump(0);
      cleaned.jump(0);
    }
    trailOpacity.jump(1);

    // Azaltılmış hareket: robot yürümez, temizlenen yol birkaç saniye görünür
    if (reducedMotion) {
      cleaned.jump(1);
      const timer = setTimeout(finish, 4000);
      return () => clearTimeout(timer);
    }
    const tour = animate(progress, 1, {
      duration: route.seconds * (1 - progress.get()),
      ease: "linear",
      onComplete: finish,
    });
    return () => tour.stop();
  }, [command, waiting, reducedMotion, route, progress, cleaned, trailOpacity]);

  // Yuvaya dön: yolun hangi ucu yakınsa oraya hızlıca git, sonra izi sil
  useEffect(() => {
    if (command !== "dock") return;
    const from = progress.get();
    const home = from > 0.5 ? 1 : 0;
    const speed = reducedMotion ? 0 : 1;
    const way = animate(progress, home, { duration: Math.abs(home - from) * 9 * speed, ease: "easeInOut" });
    const fade = animate(trailOpacity, 0, {
      delay: Math.abs(home - from) * 9 * speed,
      duration: 1.5 * speed,
      onComplete: () => {
        progress.jump(0);
        cleaned.jump(0);
        facing.set(1);
      },
    });
    return () => {
      way.stop();
      fade.stop();
    };
  }, [command, reducedMotion, progress, cleaned, trailOpacity, facing]);

  return (
    <>
      <motion.g style={{ opacity: trailOpacity }} className="mix-blend-soft-light">
        <linearGradient id={`trail-${robot}`} gradientUnits="userSpaceOnUse" x1={lightEdge[0]} x2={lightEdge[1]}>
          {light.map((level, side) => (
            <stop key={side} offset={side} stopColor="var(--on-dark)" stopOpacity={0.08 + level * 0.47} />
          ))}
        </linearGradient>
        {/* 5 birim yukarı: iz, robotun önünden değil altından çıksın */}
        <g transform={`translate(0 -5) scale(1 ${floorTilt})`}>
          <motion.path
            d={route.trail}
            fill="none"
            stroke={`url(#trail-${robot})`}
            strokeWidth={trailWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pathLength: cleaned }}
          />
        </g>
      </motion.g>
      <motion.g style={place}>
        <motion.g style={{ scaleX: facing, ...fromGround }}>{children}</motion.g>
      </motion.g>
    </>
  );
}
