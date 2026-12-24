import { Lightbulb, Thermometer } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/Button";
import { DayTeaser } from "@/components/home/DayTeaser";
import { HouseTour } from "@/components/home/HouseTour";
import { SitePlan } from "@/components/SitePlan";
import { StatusCard } from "@/components/StatusCard";
import tour from "@/content/tour.json";
import { getDictionary, readLang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { pageHref } from "@/lib/pages";

type Props = PageProps<"/[lang]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "home");
}

export default async function HomePage({ params }: Props) {
  const lang = await readLang(params);
  const { home } = getDictionary(lang);

  return (
    <>
      {/* Giriş: başlık düz zeminde, ev fotoğrafı altında tam genişlikte */}
      <section className="mx-auto max-w-[90.5rem] lg:px-6">
        <div className="px-5 pt-8 pb-8 lg:px-0 lg:pt-6 lg:pb-7">
          <h1 className="text-[2.75rem] font-semibold leading-none tracking-tight md:text-7xl lg:text-[clamp(4rem,5.8vw,5.25rem)]">
            {home.title}
          </h1>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-md text-lg text-muted lg:max-w-none">{home.text}</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={pageHref(lang, "systems")}>{home.primary}</ButtonLink>
              <ButtonLink href={pageHref(lang, "contact")} variant="secondary">
                {home.secondary}
              </ButtonLink>
            </div>
          </div>
        </div>

        <div className="relative">
          <Image
            src="/gorseller/ev-yeni.webp"
            alt={home.imageAlt}
            width={1344}
            height={756}
            priority
            className="aspect-square w-full object-cover object-[80%_50%] md:aspect-video lg:aspect-9/4 lg:rounded-frame lg:object-[50%_15%]"
          />
          {/* Kartlar geniş ekranda soldaki çimin üstünde durur, evi kapatmaz */}
          <div className="relative -mt-8 grid grid-cols-2 gap-3 px-5 lg:absolute lg:bottom-8 lg:left-8 lg:mt-0 lg:w-96 lg:px-0">
            <StatusCard icon={Lightbulb} label={home.lightLabel} value={home.lightValue} level={60} />
            <StatusCard icon={Thermometer} label={home.heatLabel} value="22°" level={70} />
          </div>
        </div>
      </section>

      {/* Koyu bant: tek cümle ve sitenin planı */}
      <section className="dark-zone relative mt-20 overflow-hidden bg-primary text-on-primary lg:mt-28">
        <SitePlan className="absolute -right-40 top-1/2 hidden h-auto w-184 -translate-y-1/2 text-secondary opacity-40 min-[1400px]:block" />
        <div className="container-site relative py-24 lg:py-36">
          <h2 className="max-w-4xl text-[2.5rem] font-semibold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
            {home.statement}
          </h2>
          <p className="mt-8 max-w-lg text-lg">{home.statementText}</p>
        </div>
      </section>

      <HouseTour t={tour[lang]} href={pageHref(lang, "systems")} />

      <DayTeaser lang={lang} />

      {/* İletişim çağrısı */}
      <section className="bg-secondary">
        <div className="container-site flex flex-col items-start gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-28">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-6xl">{home.ctaTitle}</h2>
          <ButtonLink href={pageHref(lang, "contact")}>{home.secondary}</ButtonLink>
        </div>
      </section>
    </>
  );
}
