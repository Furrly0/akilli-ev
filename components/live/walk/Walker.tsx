"use client";

import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect } from "react";
import { useHouse } from "../HouseProvider";
import { heightAt, openingClip, type Point } from "./floor";
import { sheets, takeSeconds, type useWalk } from "./useWalk";

// Karakterin kutusu, salonun ortasındaki (y=525) boyuna göre; başka yerde ölçeklenir.
// Karede boy %96, ayağın altındaki boşluk %1.
const fullHeight = heightAt(525);
const boxHeight = fullHeight / 0.96;
const boxWidth = boxHeight / 2;
const box = {
  width: `${(boxWidth / 1074) * 100}%`,
  height: `${(boxHeight / 756) * 100}%`,
  left: `${(-boxWidth / 2 / 1074) * 100}%`,
  top: `${((-boxHeight * 0.99) / 756) * 100}%`,
};

// Koltukta oturan hâli: tek kare, 209x340. Ayağının altı (392, 482), boyu 68 birim.
const seatWidth = 68 * (209 / 340);
const seat = {
  width: `${(seatWidth / 1074) * 100}%`,
  height: `${(68 / 756) * 100}%`,
  left: `${((392 - seatWidth / 2) / 1074) * 100}%`,
  top: `${((482 - 68) / 756) * 100}%`,
};

// Evin içinde yürüyen adam. Katman fotoğraf kadardır ve ayağın bastığı noktaya kaydırılır.
export function Walker({ walk }: { walk: ReturnType<typeof useWalk> }) {
  const { house } = useHouse();
  const reducedMotion = useReducedMotion();
  const { x, y, facing, turns } = walk.position;
  const { phone, going } = walk;

  const left = useTransform(x, (now) => `${(now / 1074) * 100}%`);
  const top = useTransform(y, (now) => `${(now / 756) * 100}%`);
  const scale = useTransform(y, (now) => heightAt(now) / fullHeight);

  // Yürürken kareyi yürünen yol seçer (ayak kaymaz), dururken aşağıdaki animasyon
  const stepFrame = useTransform(turns, (now) => Math.floor((now % 1) * 32));
  const standFrame = useMotionValue(0);
  useEffect(() => {
    if (phone === "pocket") return;
    if (phone === "taking") {
      const taking = animate(standFrame, [0, 23], { duration: takeSeconds, ease: "linear" });
      return () => taking.stop();
    }
    standFrame.set(24);
    if (going || reducedMotion) return;
    // Telefona dokunur: 24-31 arası ileri geri, saniyede 5 kare
    const tapping = animate(standFrame, [24, 31], {
      duration: 7 / 5,
      ease: "linear",
      repeat: 2, // 4 saniye sonra durur, yeni durakta yeniden başlar
      repeatType: "reverse",
    });
    return () => tapping.stop();
  }, [phone, going, walk.at, reducedMotion, standFrame]);

  // Bulunduğu odanın ışığı kadar aydınlanır; karanlıkta da seçilir
  const { living, kitchen, stairs } = house.lamps;
  const roomLight = useTransform(() => {
    const inKitchen = Math.min(1, Math.max(0, (x.get() - 600) / 80));
    const nearStairs = Math.max(0, 1 - Math.abs(x.get() - 620) / 90);
    const level = Math.max(living * (1 - inKitchen) + kitchen * inKitchen, stairs * nearStairs);
    return 0.45 + (level / 100) * 0.5;
  });
  const light = useSpring(roomLight, { stiffness: 120, damping: 22 });
  const filter = useTransform(light, (now) => `brightness(${now}) sepia(${0.18 * (1 - house.cool / 100)})`);

  const seated = walk.at === "sofa" && !going && phone === "hand";
  const fade = { duration: reducedMotion ? 0.15 : 0.25 }; // oturup kalkarken iki resim birbirine geçer

  const shown = going ? (phone === "hand" ? "phone" : "empty") : "stand";

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ clipPath: openingClip }}>
      {walk.ready && (
        <motion.div
          key={reducedMotion ? walk.at : "walker"} // azaltılmış harekette her durakta yeniden belirir
          initial={{ opacity: 0 }}
          animate={{ opacity: seated ? 0 : 1 }}
          transition={fade}
          className="absolute inset-0 origin-top-left"
          style={{ x: left, y: top, scale }}
        >
          <Shadow width={64} height={15} opacity={0.4} />
          <Shadow width={36} height={7} opacity={0.75} />
          <motion.div className="absolute" style={{ ...box, scaleX: facing, filter }}>
            <Sheet src={sheets.empty} frame={stepFrame} shown={shown === "empty"} />
            <Sheet src={sheets.phone} frame={stepFrame} shown={shown === "phone"} />
            <Sheet src={sheets.stand} frame={standFrame} shown={shown === "stand"} />
            {/* Elindeki telefonun yeri: büyük telefon buradan büyür */}
            {!seated && <span data-walk-phone className="absolute top-[24%] left-[74%] h-[5%] w-[10%]" />}
          </motion.div>
        </motion.div>
      )}
      {walk.ready && (
        <motion.div initial={false} animate={{ opacity: seated ? 1 : 0 }} transition={fade} className="absolute inset-0">
          <Shadow at={{ x: 398, y: 480 }} width={30} height={6} opacity={0.6} />
          <motion.div
            className="absolute bg-contain bg-center bg-no-repeat"
            style={{ ...seat, backgroundImage: `url(${sheets.seat})`, filter }}
          >
            {seated && <span data-walk-phone className="absolute top-[20%] left-[73%] h-[6%] w-[10%]" />}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

// 8x4'lük kare sayfası; yalnız bir karesi görünür. Gizlenen sayfa 120 ms'de solar, açılan hemen görünür.
function Sheet({ src, frame, shown }: { src: string; frame: MotionValue<number>; shown: boolean }) {
  const backgroundPosition = useTransform(frame, (now) => {
    const index = Math.round(now);
    return `${((index % 8) / 7) * 100}% ${(Math.floor(index / 8) / 3) * 100}%`;
  });
  return (
    <motion.div
      className={`absolute inset-0 ${shown ? "" : "opacity-0 transition-opacity duration-120"}`}
      style={{ backgroundImage: `url(${src})`, backgroundSize: "800% 400%", backgroundPosition }}
    />
  );
}

// Ayağın altındaki yere yatık gölge
type ShadowProps = { at?: Point; width: number; height: number; opacity: number };
function Shadow({ at = { x: 0, y: 0 }, width, height, opacity }: ShadowProps) {
  return (
    <div
      className="absolute -translate-1/2 bg-radial-[closest-side] from-dark to-transparent mix-blend-multiply"
      style={{
        left: `${(at.x / 1074) * 100}%`,
        top: `${(at.y / 756) * 100}%`,
        width: `${(width / 1074) * 100}%`,
        height: `${(height / 756) * 100}%`,
        opacity,
      }}
    />
  );
}
