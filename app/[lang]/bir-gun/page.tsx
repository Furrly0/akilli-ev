import {
  Blinds,
  Bot,
  Lightbulb,
  LightbulbOff,
  LockKeyhole,
  Thermometer,
  ThermometerSnowflake,
} from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { CarScene } from "@/components/day/CarScene";
import { DayLine } from "@/components/day/DayLine";
import { FilmScene } from "@/components/day/FilmScene";
import { HomeScene } from "@/components/day/HomeScene";
import { HouseScene } from "@/components/day/HouseScene";
import { LightScene } from "@/components/day/LightScene";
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
  const { lineLabel, jobsTitle, clip, wake, leave, car, work, home, light, film, sleep, closing } = texts[lang];
  const shared = { lang, jobsTitle, clipTexts: clip }; // Her sahnede aynı olan bilgiler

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
          <StatusCard icon={Blinds} label={wake.blindsLabel} value={wake.blindsValue} level={50} />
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

        <HouseScene t={work} shared={shared} />

        <HomeScene t={home} shared={shared} />

        <LightScene t={light} />

        <FilmScene t={film} shared={shared} />

        <Scene
          {...shared}
          hour="23:30"
          tone="night"
          layout="photoRight"
          title={sleep.title}
          text={sleep.text}
          photo={{ src: "/gorseller/gun-2330.webp", alt: sleep.imageAlt, width: 1344, height: 756 }}
          note={sleep.note}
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
