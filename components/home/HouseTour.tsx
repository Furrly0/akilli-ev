"use client";

import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { type ReactNode, useRef } from "react";
import { ButtonLink } from "@/components/Button";
import { Flight } from "@/components/home/Flight";
import { FrontWall } from "@/components/home/FrontWall";
import styles from "@/components/home/HouseTour.module.css";
import type tourTexts from "@/content/tour.json";
import type { getDictionary, Lang } from "@/lib/i18n";

const size = { width: 1344, height: 756 };

// Kaydırmanın ilk üçte biri uçuş, kalanı evin içindeki tur
const flightShare = 1 / 3;

// Uçuştaki iki cümlenin zamanı: kapıya inerken ve eve dönerken
const flightLines = [
  [0.18, 0.22, 0.3, 0.34],
  [0.58, 0.62, 0.76, 0.8],
];

// Kameranın yolu. at: turun neresi (0 = baş, 1 = son). zoom: yakınlık.
// x ve y: fotoğrafın hangi noktasına yaklaşıldığı, soldan ve üstten yüzde.
const camera = [
  { at: 0.03, zoom: 1, x: 80, y: 60 }, // bütün ev, duvarı kapalı
  { at: 0.1, zoom: 1.3, x: 78, y: 52 }, // duvara yaklaşır
  { at: 0.21, zoom: 1.3, x: 78, y: 52 }, // duvar burada ikiye ayrılır
  { at: 0.3, zoom: 1.6, x: 72, y: 78 }, // merdiven ve salon
  { at: 0.44, zoom: 1.6, x: 72, y: 78 },
  { at: 0.53, zoom: 1.6, x: 92, y: 14 }, // yatak odası, termostat
  { at: 0.61, zoom: 1.6, x: 92, y: 14 },
  { at: 0.67, zoom: 1.8, x: 100, y: 6 }, // yan duvardaki kamera
  { at: 0.79, zoom: 1.8, x: 100, y: 6 },
  { at: 0.85, zoom: 1.25, x: 100, y: 10 }, // çatı ve mutfak
  { at: 0.92, zoom: 1.25, x: 100, y: 10 },
  { at: 0.98, zoom: 1, x: 80, y: 60 }, // yeniden bütün ev
];

// Dört durak. show: yazı ne zaman belirir, durur ve kaybolur.
// dots: çalışan cihazın fotoğraftaki yeri. photo ve crop yalnız liste hâlinde kullanılır.
const stops = [
  { key: "light", show: [0.27, 0.3, 0.43, 0.46], dots: [], photo: "oda/hall-acik.avif", crop: undefined },
  {
    key: "climate",
    show: [0.49, 0.52, 0.59, 0.62],
    dots: [{ left: 75, top: 32.1 }],
    photo: "ev-tur.avif",
    crop: { scale: 1.8, transformOrigin: "92% 14%" },
  },
  { key: "security", show: [0.64, 0.68, 0.77, 0.8], dots: [{ left: 93, top: 22.7 }], photo: "kapi-zili.webp", crop: undefined },
  {
    key: "energy",
    show: [0.82, 0.86, 0.91, 0.93],
    dots: [{ left: 71, top: 9.8 }],
    photo: "ev-tur.avif",
    crop: { scale: 1.25, transformOrigin: "100% 10%" },
  },
] as const;

type Props = {
  lang: Lang;
  home: ReturnType<typeof getDictionary>["home"];
  t: typeof tourTexts.tr;
  links: { systems: string; contact: string };
};

// Ana sayfanın açılışı ve ev turu tek sahnedir: siteyi yukarıdan görürüz, kaydırdıkça eve uçarız,
// sonra duvar açılır ve kamera dört sistemi sırayla gösterir.
// Kaydırma normal sürer; yalnız ne kadar kaydırıldığı okunur (scroll, 0 ile 1 arası).
export function HouseTour({ lang, home, t, links }: Props) {
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress: scroll } = useScroll({ target: section, offset: ["start 72px", "end end"] });
  const flight = useTransform(scroll, [0, flightShare], [0, 1]);
  // Turun kendi 0-1 sayacı; uçuş sürerken eksidir (clamp: false), böylece ilk yazı erken görünmez
  const progress = useTransform(scroll, [flightShare, 1], [0, 1], { clamp: false });

  const times = camera.map((shot) => shot.at);
  const scale = useTransform(progress, times, camera.map((shot) => shot.zoom));
  // Büyüyen fotoğraf, seçilen nokta yerinde kalacak kadar sola ve yukarı kaydırılır
  const x = useTransform(progress, times, camera.map((shot) => `${shot.x * (1 - shot.zoom)}%`));
  const y = useTransform(progress, times, camera.map((shot) => `${shot.y * (1 - shot.zoom)}%`));

  const panelX = useTransform(progress, [0.21, 0.27, 0.93, 0.99], ["-100%", "0%", "0%", "-100%"]);
  const lightOn = useTransform(progress, [0.35, 0.38], [0, 1]);
  const wallOpen = useTransform(progress, [0.09, 0.21], [0, 1]);
  const linkClicks = useTransform(progress, (value) => (value > 0.95 ? "auto" : "none"));
  const shade = useTransform(flight, [0.1, 0.25], [1, 0]);
  const heroLinks = useTransform(flight, (value) => (value < 0.25 ? "visible" : "hidden"));

  return (
    <section ref={section} className={`dark-zone bg-dark text-on-dark ${styles.tour}`}>
      <div className={styles.stage}>
        <div className={styles.photos}>
          <motion.div className={styles.film} style={{ x, y, scale }}>
            <Image {...size} src="/gorseller/ev-tur.avif" alt={t.houseAlt} className="w-full" />
            <FrontWall open={wallOpen} />
            {stops.map(({ key, show, dots }) =>
              dots.map((dot) => <Dot key={`${key}-${dot.left}`} progress={progress} show={show} {...dot} />),
            )}
          </motion.div>

          {/* Işık: önce karanlık giriş holü gelir, sonra aynı kadrajın aydınlık hâli üstünde belirir */}
          <CloseUp progress={progress} show={[0.26, 0.3, 0.46, 0.49]} zoom={[1.15, 1]}>
            <Image {...size} src="/gorseller/oda/hall-kapali.avif" alt="" className="size-full object-cover object-[85%_50%]" />
            <motion.div className="absolute inset-0" style={{ opacity: lightOn }}>
              <Image {...size} src="/gorseller/oda/hall-acik.avif" alt={t.light.alt} className="size-full object-cover object-[85%_50%]" />
            </motion.div>
          </CloseUp>

          {/* Güvenlik: dış kameradan sonra zilin gördüğü görüntü */}
          <CloseUp progress={progress} show={[0.71, 0.74, 0.78, 0.82]} zoom={[1.15, 1]}>
            <Image {...size} src="/gorseller/kapi-zili.webp" alt={t.security.alt} className="size-full object-cover object-[40%_50%]" />
          </CloseUp>

          <Flight progress={flight} lang={lang} />
        </div>

        {/* Koyu yazı paneli ve turun neresinde olduğumuzu gösteren çizgi */}
        <motion.div aria-hidden="true" className={`bg-dark ${styles.panel}`} style={{ x: panelX }}>
          <div className={`h-0.5 bg-on-dark/20 ${styles.progress}`}>
            <motion.div className="h-full origin-left bg-on-dark" style={{ scaleX: scroll }} />
          </div>
        </motion.div>

        {/* Açılış: yazı geniş ekranda denizin üstünde durur, arkasında hafif karartma var */}
        <motion.div aria-hidden="true" className={styles.shade} style={{ opacity: shade }} />
        <Caption progress={flight} show={[-1, 0, 0.1, 0.25]} className={styles.hero}>
          <h1 className="text-[2.75rem] font-semibold leading-none tracking-tight md:text-7xl lg:text-[clamp(3.5rem,5.2vw,5.25rem)]">
            {home.title}
          </h1>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-md text-lg lg:max-w-none">{home.text}</p>
            <motion.div className={`flex flex-wrap gap-3 ${styles.link}`} style={{ visibility: heroLinks }}>
              <ButtonLink href={links.systems} variant="light">
                {home.primary}
              </ButtonLink>
              <ButtonLink href={links.contact} variant="lightOutline">
                {home.secondary}
              </ButtonLink>
            </motion.div>
          </div>
        </Caption>

        <a href="#tur-sonu" className={`flex min-h-11 items-center rounded-button bg-dark px-4 font-semibold underline-offset-4 hover:underline ${styles.skip}`}>
          {t.skip}
        </a>

        {/* Uçuş sırasında iki kısa cümle */}
        {t.flight.map((line, i) => (
          <Caption key={line} progress={flight} show={flightLines[i]} className={`${styles.onSky} ${styles.flightLine}`}>
            <p className="font-heading text-4xl font-semibold leading-tight tracking-tight md:text-5xl xl:text-[3.2vw]">{line}</p>
          </Caption>
        ))}

        <Caption progress={progress} show={[-0.03, 0, 0.04, 0.08]} className={styles.onSky}>
          <h2 className="text-4xl font-semibold tracking-tight md:text-5xl xl:text-[3.2vw]">{t.title}</h2>
          <p className="mt-4 max-w-md text-lg text-balance">{t.text}</p>
        </Caption>

        {stops.map(({ key, show, photo, crop }) => (
          <Caption key={key} progress={progress} show={show} className={styles.stop}>
            <div className={`overflow-hidden rounded-card ${styles.listPhoto}`}>
              <Image {...size} src={`/gorseller/${photo}`} alt={t[key].alt} style={crop} className="w-full" />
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
            <ButtonLink href={links.systems}>{t.link}</ButtonLink>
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
