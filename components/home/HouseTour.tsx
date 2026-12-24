"use client";

import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { type ReactNode, useRef } from "react";
import { ButtonLink } from "@/components/Button";
import styles from "@/components/home/HouseTour.module.css";
import type tourTexts from "@/content/tour.json";

const size = { width: 1344, height: 756 };

// Kameranın yolu. at: turun neresi (0 = baş, 1 = son). zoom: yakınlık.
// x ve y: fotoğrafın hangi noktasına yaklaşıldığı, soldan ve üstten yüzde.
const camera = [
  { at: 0.06, zoom: 1, x: 80, y: 60 }, // bütün ev
  { at: 0.17, zoom: 1.6, x: 72, y: 78 }, // merdiven ve salon
  { at: 0.34, zoom: 1.6, x: 72, y: 78 },
  { at: 0.45, zoom: 1.6, x: 92, y: 14 }, // yatak odası, termostat
  { at: 0.54, zoom: 1.6, x: 92, y: 14 },
  { at: 0.61, zoom: 1.8, x: 100, y: 6 }, // yan duvardaki kamera
  { at: 0.75, zoom: 1.8, x: 100, y: 6 },
  { at: 0.82, zoom: 1.25, x: 100, y: 10 }, // çatı ve mutfak
  { at: 0.9, zoom: 1.25, x: 100, y: 10 },
  { at: 0.98, zoom: 1, x: 80, y: 60 }, // yeniden bütün ev
];

// Dört durak. show: yazı ne zaman belirir, durur ve kaybolur.
// dots: çalışan cihazın fotoğraftaki yeri. photo ve crop yalnız liste hâlinde kullanılır.
const stops = [
  { key: "light", show: [0.14, 0.18, 0.33, 0.37], dots: [], photo: "koridor-aydinlik", crop: undefined },
  {
    key: "climate",
    show: [0.4, 0.44, 0.52, 0.55],
    dots: [{ left: 75, top: 32.1 }],
    photo: "ev-yeni",
    crop: { scale: 1.8, transformOrigin: "92% 14%" },
  },
  { key: "security", show: [0.58, 0.62, 0.73, 0.76], dots: [{ left: 93, top: 22.7 }], photo: "gun-1830", crop: undefined },
  {
    key: "energy",
    show: [0.79, 0.83, 0.89, 0.92],
    dots: [{ left: 71, top: 9.8 }, { left: 84.3, top: 60.5 }],
    photo: "ev-yeni",
    crop: { scale: 1.25, transformOrigin: "100% 10%" },
  },
] as const;

type Props = { t: typeof tourTexts.tr; href: string };

// Ana sayfadaki ev turu: kaydırdıkça kamera eve yaklaşır ve dört sistemi sırayla gösterir.
// Kaydırma normal sürer; yalnız ne kadar kaydırıldığı okunur (progress, 0 ile 1 arası).
export function HouseTour({ t, href }: Props) {
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress: progress } = useScroll({ target: section, offset: ["start 72px", "end end"] });

  const times = camera.map((shot) => shot.at);
  const scale = useTransform(progress, times, camera.map((shot) => shot.zoom));
  // Büyüyen fotoğraf, seçilen nokta yerinde kalacak kadar sola ve yukarı kaydırılır
  const x = useTransform(progress, times, camera.map((shot) => `${shot.x * (1 - shot.zoom)}%`));
  const y = useTransform(progress, times, camera.map((shot) => `${shot.y * (1 - shot.zoom)}%`));

  const panelX = useTransform(progress, [0.06, 0.14, 0.92, 0.99], ["-100%", "0%", "0%", "-100%"]);
  const lightOn = useTransform(progress, [0.23, 0.27], [0, 1]);
  const linkClicks = useTransform(progress, (value) => (value > 0.95 ? "auto" : "none"));

  return (
    <section ref={section} className={`dark-zone bg-dark text-on-dark ${styles.tour}`}>
      <div className={styles.stage}>
        <div className={styles.photos}>
          <motion.div className={styles.film} style={{ x, y, scale }}>
            {/* Turun ilk karesi: ileride bu fotoğrafın yerine uçuş videosu gelebilir */}
            <Image {...size} src="/gorseller/ev-yeni.webp" alt={t.houseAlt} className="w-full" />
            {stops.map(({ key, show, dots }) =>
              dots.map((dot) => <Dot key={`${key}-${dot.left}`} progress={progress} show={show} {...dot} />),
            )}
          </motion.div>

          {/* Işık: önce karanlık koridor gelir, sonra aynı kadrajın aydınlık hâli üstünde belirir */}
          <CloseUp progress={progress} show={[0.13, 0.18, 0.36, 0.4]} zoom={[1.15, 1]}>
            <Image {...size} src="/gorseller/koridor-karanlik.webp" alt="" className="size-full object-cover object-[90%_50%]" />
            <motion.div className="absolute inset-0" style={{ opacity: lightOn }}>
              <Image {...size} src="/gorseller/koridor-aydinlik.webp" alt={t.light.alt} className="size-full object-cover object-[90%_50%]" />
            </motion.div>
          </CloseUp>

          {/* Güvenlik: dış kameradan sonra ön kapı ve zil */}
          <CloseUp progress={progress} show={[0.66, 0.69, 0.74, 0.79]} zoom={[1.3, 1.5]}>
            <Image {...size} src="/gorseller/gun-1830.webp" alt={t.security.alt} className="size-full object-cover object-[65%_50%]" />
          </CloseUp>
        </div>

        {/* Koyu yazı paneli ve turun neresinde olduğumuzu gösteren çizgi */}
        <motion.div aria-hidden="true" className={`bg-dark ${styles.panel}`} style={{ x: panelX }}>
          <div className={`h-0.5 bg-on-dark/20 ${styles.progress}`}>
            <motion.div className="h-full origin-left bg-on-dark" style={{ scaleX: progress }} />
          </div>
        </motion.div>

        <Caption progress={progress} show={[-1, 0, 0.05, 0.09]} className={styles.onSky}>
          <h2 className="text-4xl font-semibold tracking-tight md:text-5xl xl:text-[3.2vw]">{t.title}</h2>
          <p className="mt-4 max-w-md text-lg text-balance">{t.text}</p>
        </Caption>

        {stops.map(({ key, show, photo, crop }) => (
          <Caption key={key} progress={progress} show={show} className={styles.stop}>
            <div className={`overflow-hidden rounded-card ${styles.listPhoto}`}>
              <Image {...size} src={`/gorseller/${photo}.webp`} alt={t[key].alt} style={crop} className="w-full" />
            </div>
            <div>
              <h3 className="text-5xl font-semibold tracking-tight lg:text-7xl">{t[key].title}</h3>
              <p className="mt-4 max-w-md text-lg text-balance lg:mt-6">{t[key].text}</p>
              <ul className="mt-5 max-w-md lg:mt-8">
                {t[key].devices.map(({ name, state }) => (
                  <li key={name} className="flex items-center gap-3 border-t border-on-dark/20 py-2.5 lg:py-3">
                    {name}
                    {/* Yanan küçük pencere: cihaz şu an çalışıyor. Işık durağında lambalarla birlikte belirir */}
                    <motion.span
                      className={`ml-auto flex items-center gap-3 font-semibold ${styles.state}`}
                      style={key === "light" ? { opacity: lightOn } : undefined}
                    >
                      {state}
                      <span aria-hidden="true" className="size-3 rounded-window bg-accent" />
                    </motion.span>
                  </li>
                ))}
              </ul>
            </div>
          </Caption>
        ))}

        {/* Klavyeyle düğmeye gelinirse sayfa turun sonuna iner, düğme görünür olur */}
        <Caption progress={progress} show={[0.95, 0.99, 2, 3]} className={styles.onSky}>
          <p className="font-heading text-4xl font-semibold leading-tight tracking-tight xl:text-[3.2vw]">{t.endText}</p>
          <motion.div
            className={`mt-6 ${styles.link}`}
            style={{ pointerEvents: linkClicks }}
            onFocus={(event) => {
              if (event.target.matches(":focus-visible")) section.current?.scrollIntoView({ block: "end" });
            }}
          >
            <ButtonLink href={href}>{t.link}</ButtonLink>
          </motion.div>
        </Caption>
      </div>
    </section>
  );
}

// show: [belirmeye başlar, tam görünür, kaybolmaya başlar, kaybolur]
type Timed = { progress: MotionValue<number>; show: readonly number[] };

// Yazı alttan hafifçe yükselerek gelir, yukarı doğru gider
function Caption(props: Timed & { className: string; children: ReactNode }) {
  const { progress, show, className, children } = props;
  const opacity = useTransform(progress, [...show], [0, 1, 1, 0]);
  const y = useTransform(progress, [...show], [32, 0, 0, -32]);
  return (
    <motion.div className={`${styles.caption} ${className}`} style={{ opacity, y }}>
      {children}
    </motion.div>
  );
}

// Evin fotoğrafının üstünde beliren yakın plan; göründüğü sürece kamera yavaşça ilerler
function CloseUp(props: Timed & { zoom: number[]; children: ReactNode }) {
  const { progress, show, zoom, children } = props;
  // inset(üst sağ alt sol): fotoğraf alttan yukarı açılır, giderken yine yukarı kapanır
  const open = "inset(0% 0% 0% 0%)";
  const clipPath = useTransform(progress, [...show], ["inset(100% 0% 0% 0%)", open, open, "inset(0% 0% 100% 0%)"]);
  const scale = useTransform(progress, [show[0], show[3]], zoom);
  return (
    <motion.div className={styles.closeUp} style={{ clipPath }}>
      <motion.div className="size-full" style={{ scale }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

// Çalışan cihazın üstündeki halka
function Dot({ progress, show, left, top }: Timed & { left: number; top: number }) {
  const opacity = useTransform(progress, [...show], [0, 1, 1, 0]);
  return (
    <motion.span
      aria-hidden="true"
      className={`size-5 -translate-1/2 rounded-full lg:size-7 border-2 border-surface ring-2 ring-primary ${styles.dot}`}
      style={{ opacity, left: `${left}%`, top: `${top}%` }}
    />
  );
}
