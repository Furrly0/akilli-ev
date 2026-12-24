import {
  Blinds,
  Bot,
  Camera,
  Car,
  DoorClosedLocked,
  Droplets,
  LampCeiling,
  Radar,
  SolarPanel,
  SunDim,
  Thermometer,
  Video,
  WashingMachine,
  Wind,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import type { SystemsTexts } from "./texts";

// Başlık, kısa metin ve cihaz listesi. Cihazların sırası metin dosyasındaki sırayla aynıdır.
function CardText(props: { texts: SystemsTexts["light"]; icons: LucideIcon[]; listClass: string }) {
  const { texts, icons, listClass } = props;
  return (
    <>
      <h3 className="text-4xl font-semibold tracking-tight md:text-5xl lg:text-4xl xl:text-6xl">{texts.title}</h3>
      <p className="mt-4 max-w-md text-lg leading-normal">{texts.text}</p>
      <ul className={`mt-5 flex font-semibold ${listClass}`}>
        {texts.devices.map((device, i) => {
          const Icon = icons[i];
          return (
            <li key={device} className="flex items-center gap-2">
              <Icon aria-hidden="true" className="size-5 shrink-0" />
              {device}
            </li>
          );
        })}
      </ul>
    </>
  );
}

const card = "relative col-span-full flex flex-col overflow-hidden rounded-frame lg:h-130";
const row = "flex-wrap gap-x-6 gap-y-2";

// Dört sistem: üstte 7 + 5, altta 5 + 7 kolon
export function SystemCards({ t }: { t: SystemsTexts }) {
  return (
    <section className="container-site pb-24 lg:pb-32">
      <h2 className="sr-only">{t.systemsTitle}</h2>
      <div className="grid-site">
        <article className={`${card} bg-surface lg:col-span-7`}>
          <div className="p-6 md:p-9">
            <CardText texts={t.light} icons={[Blinds, SunDim, LampCeiling, Radar]} listClass={row} />
          </div>
          <Image
            src="/gorseller/sistem-isik.webp"
            alt={t.light.alt}
            width={1440}
            height={561}
            priority
            className="mt-auto h-auto min-h-0 w-full flex-1 object-cover"
          />
        </article>

        <article className={`${card} bg-secondary lg:col-span-5`}>
          <Image
            src="/gorseller/sistem-iklim.webp"
            alt={t.climate.alt}
            width={1000}
            height={619}
            className="h-auto min-h-0 w-full flex-1 object-cover"
          />
          <div className="p-6 md:p-9">
            <CardText texts={t.climate} icons={[Thermometer, Wind]} listClass={row} />
          </div>
        </article>

        <article className={`${card} dark-zone bg-primary text-on-primary lg:col-span-5`}>
          <div className="w-[62%] flex-1 p-6 md:p-9 lg:w-[64%] lg:pr-5">
            <CardText
              texts={t.security}
              icons={[DoorClosedLocked, Video, Camera, Droplets]}
              listClass="flex-col gap-3"
            />
          </div>
          <Image
            src="/gorseller/sistem-guvenlik.webp"
            alt={t.security.alt}
            width={400}
            height={1040}
            className="absolute inset-y-0 right-0 h-full w-[38%] object-cover object-[50%_20%] lg:w-[36%]"
          />
        </article>

        <article className={`${card} bg-surface lg:col-span-7`}>
          <Image
            src="/gorseller/sistem-enerji.webp"
            alt={t.energy.alt}
            width={1380}
            height={1040}
            className="h-auto w-full lg:absolute lg:inset-0 lg:h-full lg:object-cover"
          />
          <div className="p-6 md:p-9 lg:relative lg:w-[46%]">
            <CardText texts={t.energy} icons={[SolarPanel, Car, WashingMachine, Bot]} listClass={row} />
          </div>
        </article>
      </div>
    </section>
  );
}
