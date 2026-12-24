import {
  Blinds,
  Bot,
  CarFront,
  EvCharger,
  LampFloor,
  LampWallUp,
  Lightbulb,
  LightbulbOff,
  LockKeyhole,
  ShieldCheck,
  SolarPanel,
  Thermometer,
  ThermometerSnowflake,
  Tv,
  WashingMachine,
  WavesLadder,
} from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { CarScene } from "@/components/day/CarScene";
import { DayLine } from "@/components/day/DayLine";
import { Scene } from "@/components/day/Scene";
import { PageIntro } from "@/components/PageIntro";
import { StatusCard } from "@/components/StatusCard";
import dayTexts from "@/content/day.json";
import { getDictionary, type Lang, readLang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { pageHref } from "@/lib/pages";

type Props = PageProps<"/[lang]/bir-gun">;

// İki dilin anahtarları aynı olmalı: eksik çeviri varsa TypeScript hata verir.
const texts: Record<Lang, typeof dayTexts.tr & typeof dayTexts.en> = dayTexts;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "day");
}

export default async function DayPage({ params }: Props) {
  const lang = await readLang(params);
  const { day } = getDictionary(lang);
  const { lineLabel, jobsTitle, wake, leave, car, work, home, film, sleep, closing } = texts[lang];
  const shared = { lang, jobsTitle }; // Her sahnede aynı olan bilgiler

  return (
    <div className="flex flex-col">
      <DayLine lang={lang} label={lineLabel} />
      <PageIntro title={day.title} text={day.text} />

      {/* Eksi boşluk: ilk sahne girişe yaklaşır, ilk ekranda görünür */}
      <ol className="-mt-16 lg:-mt-28">
        <Scene
          {...shared}
          hour="07:00"
          tone="morning"
          layout="photoLeft"
          title={wake.title}
          text={wake.text}
          photo={{ src: "/gorseller/gun-0700.webp", alt: wake.imageAlt, width: 1344, height: 756, loading: "eager" }}
          jobs={[
            { icon: Blinds, text: wake.blinds },
            { icon: Thermometer, text: wake.heat },
            { icon: Lightbulb, text: wake.hall },
          ]}
        >
          <StatusCard icon={Blinds} label={wake.blindsLabel} value={wake.blindsValue} level={100} />
          <StatusCard icon={Thermometer} label={wake.heatLabel} value="21°" level={65} />
        </Scene>

        <Scene
          {...shared}
          hour="08:30"
          tone="morning"
          layout="photoRight"
          title={leave.title}
          text={leave.text}
          photo={{ src: "/gorseller/gun-0830.webp", alt: leave.imageAlt, width: 1096, height: 616 }}
          jobs={[
            { icon: LockKeyhole, text: leave.lock },
            { icon: LightbulbOff, text: leave.lights },
            { icon: Bot, text: leave.vacuum },
          ]}
        >
          <StatusCard icon={LightbulbOff} label={leave.lightsLabel} value={leave.lightsValue} level={0} />
          <StatusCard icon={Bot} label={leave.vacuumLabel} value={leave.vacuumValue} level={15} />
        </Scene>

        <CarScene t={car} />

        <Scene
          {...shared}
          hour="12:30"
          tone="noon"
          layout="wide"
          title={work.title}
          text={work.text}
          photo={{ src: "/gorseller/gun-1230.webp", alt: work.imageAlt, width: 1344, height: 756 }}
          jobs={[
            { icon: SolarPanel, text: work.solar },
            { icon: WashingMachine, text: work.washer },
            { icon: WavesLadder, text: work.pool },
          ]}
        >
          <StatusCard icon={SolarPanel} label={work.solarLabel} value={work.solarValue} level={80} />
          <StatusCard icon={WashingMachine} label={work.washerLabel} value={work.washerValue} level={55} />
        </Scene>

        <Scene
          {...shared}
          hour="18:30"
          tone="evening"
          layout="photoLeft"
          title={home.title}
          text={home.text}
          photo={{ src: "/gorseller/gun-1830.webp", alt: home.imageAlt, width: 1344, height: 756 }}
          jobs={[
            { icon: CarFront, text: home.gate },
            { icon: EvCharger, text: home.charge },
            { icon: LampWallUp, text: home.porch },
          ]}
        >
          <StatusCard icon={LampWallUp} label={home.porchLabel} value={home.porchValue} level={80} />
          <StatusCard icon={EvCharger} label={home.chargeLabel} value={home.chargeValue} level={46} />
        </Scene>

        <Scene
          {...shared}
          hour="21:00"
          tone="night"
          layout="wide"
          title={film.title}
          text={film.text}
          photo={{ src: "/gorseller/gun-2100.webp", alt: film.imageAlt, width: 1344, height: 756 }}
          jobs={[
            { icon: Blinds, text: film.blinds },
            { icon: LampFloor, text: film.lights },
            { icon: Tv, text: film.tv },
          ]}
        >
          <StatusCard icon={LampFloor} label={film.lightsLabel} value={film.lightsValue} level={15} />
          <StatusCard icon={Tv} label={film.tvLabel} value={film.tvValue} level={100} />
        </Scene>

        <Scene
          {...shared}
          hour="23:30"
          tone="night"
          layout="photoRight"
          title={sleep.title}
          text={sleep.text}
          photo={{ src: "/gorseller/gun-2330.webp", alt: sleep.imageAlt, width: 1344, height: 756 }}
          jobs={[
            { icon: LightbulbOff, text: sleep.lights },
            { icon: ShieldCheck, text: sleep.lock },
            { icon: ThermometerSnowflake, text: sleep.heat },
          ]}
        >
          <StatusCard icon={LightbulbOff} label={sleep.lightsLabel} value={sleep.lightsValue} level={0} />
          <StatusCard icon={ThermometerSnowflake} label={sleep.heatLabel} value="19°" level={45} />
        </Scene>
      </ol>

      {/* Kapanış: gün biter, sayfa yeniden sabah rengine döner */}
      <section className="container-site flex flex-col items-start gap-10 py-24 lg:py-40">
        <h2 className="max-w-5xl text-5xl font-semibold leading-none tracking-tight md:text-7xl lg:text-8xl">
          {closing.title}
        </h2>
        <ButtonLink href={pageHref(lang, "contact")}>{closing.button}</ButtonLink>
      </section>
    </div>
  );
}
