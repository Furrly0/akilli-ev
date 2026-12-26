"use client";

import { motion, useReducedMotion } from "motion/react";
import { Robot } from "../../devices/visuals/Robot";
import { makeRoute } from "../../devices/visuals/robotPaths";
import { useHouse } from "../../HouseProvider";

const darkPhoto = "/gorseller/oda/garden-kapali.avif";
const litPhoto = "/gorseller/oda/garden-acik.avif";

// Fotoğraftaki (1344x756) köşeleri CSS'in anladığı yüzdeye çevirir
const shape = (points: [x: number, y: number][]) =>
  `polygon(${points.map(([x, y]) => `${(x / 13.44).toFixed(2)}% ${(y / 7.56).toFixed(2)}%`).join(", ")})`;

// Bahçe lambasından ayrı yanan yerler
const pool = shape([[532, 485], [750, 485], [911, 657], [307, 657]]);
const livingGlass = shape([[869, 346], [1030, 315], [1030, 543], [869, 478]]);
const kitchenGlass = shape([[824, 354], [845, 352], [845, 467], [824, 460]]);
const bedroomGlass = shape([[909, 191], [1050, 191], [1050, 197], [932, 254], [927, 240], [909, 230]]);
const heater = shape([[632, 350], [691, 350], [691, 361], [632, 361]]);

// Fotoğrafın bir parçası: altta ışıksız, üstte kendi ışığı kadar görünen ışıklı hâli
function Region({ clip, level }: { clip: string; level: number }) {
  return (
    <div className="absolute inset-0" style={{ clipPath: clip }}>
      <Photo level={level} />
    </div>
  );
}

function Photo({ level }: { level: number }) {
  return (
    <>
      <div className="absolute inset-0" style={{ background: `url(${darkPhoto}) 0 0 / 100% 100%` }} />
      <div
        className="absolute inset-0 transition-opacity duration-600"
        style={{ background: `url(${litPhoto}) 0 0 / 100% 100%`, opacity: level }}
      />
    </>
  );
}

// Havuzun suyu: aynı suyun hafif kaymış iki kopyası sırayla belirip kaybolur, yüzey kıpırdar
const drifts = [{ x: ["-0.35%", "0.35%"], delay: 0 }, { x: ["0.35%", "-0.35%"], delay: 2 }];

function PoolWater({ level }: { level: number }) {
  const still = useReducedMotion();
  return (
    <div className="absolute inset-0" style={{ clipPath: pool }}>
      <Photo level={level} />
      {!still &&
        drifts.map(({ x, delay }) => (
          <motion.div
            key={delay}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.6, 0], x, y: ["0%", "0.5%"] }}
            transition={{ duration: 4, delay, repeat: Infinity, ease: "easeInOut" }}
          >
            <Photo level={level} />
          </motion.div>
        ))}
    </div>
  );
}

// Çim robotunun yolu: sağdaki yuvasından çıkar, havuzun yanına gider, öndeki çimi dolaşıp döner
const mowerRoute = makeRoute(
  [
    [1285, 656], [1180, 660], [1060, 652], [985, 612], [922, 562], [980, 596], [1062, 650],
    [1150, 700], [1230, 728], [1290, 700], [1285, 656],
  ],
  617,
  26,
  379,
);
// Bütün fotoğraf eksi öndeki bahçe lambası: robot onun arkasından geçer
const behindPost = "M0 0H1344V756H0Z M1007 625Q1020 619 1033 625V632H1026V698H1014V632H1007Z";

export function GardenVisual() {
  const { house } = useHouse();
  const { garden, pool: poolLamp, living, kitchen, bedroom } = house.lamps;
  const sprite = { x: -45, y: -45, width: 90, height: 50 };

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <PoolWater level={poolLamp / 100} />
      {/* Evin camları, içerideki lamba yanınca aydınlanır */}
      <Region clip={livingGlass} level={living / 100} />
      <Region clip={kitchenGlass} level={kitchen / 100} />
      <Region clip={bedroomGlass} level={bedroom / 100} />
      <Region clip={heater} level={house.patioHeater ? 1 : 0} />

      <svg viewBox="0 0 1344 756" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id="tour-patio">
            <stop offset="0" stopColor="color-mix(in srgb, var(--accent) 60%, var(--error))" stopOpacity="0.5" />
            <stop offset="1" stopColor="color-mix(in srgb, var(--accent) 60%, var(--error))" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="tour-mower-shadow">
            <stop offset="0.4" stopColor="var(--dark)" stopOpacity="0.6" />
            <stop offset="1" stopColor="var(--dark)" stopOpacity="0" />
          </radialGradient>
          <clipPath id="tour-behind-post">
            <path d={behindPost} clipRule="evenodd" />
          </clipPath>
        </defs>

        {/* Isıtıcının koltuklara vuran sıcak ışığı */}
        <ellipse
          cx="661"
          cy="400"
          rx="120"
          ry="80"
          fill="url(#tour-patio)"
          className="transition-opacity duration-1000"
          style={{ opacity: house.patioHeater ? 1 : 0 }}
        />

        <g clipPath="url(#tour-behind-post)">
          {/* İz çizilmez: yol taşların üstünden de geçiyor */}
          <Robot robot="mower" route={mowerRoute} turns trailWidth={0} light={[garden / 100, garden / 100]}>
            <ellipse cx="2" cy="-4" rx="50" ry="11" fill="url(#tour-mower-shadow)" />
            <image href="/gorseller/oda/garden-robot-kapali.avif" {...sprite} />
            <image
              href="/gorseller/oda/garden-robot-acik.avif"
              {...sprite}
              className="transition-opacity duration-600"
              style={{ opacity: garden / 100 }}
            />
          </Robot>
        </g>
      </svg>
    </div>
  );
}
