import { Lightbulb, Thermometer } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/Button";
import { SitePlan } from "@/components/SitePlan";
import { StatusCard } from "@/components/StatusCard";
import { getDictionary, readLang } from "@/lib/i18n";
import { pageHref, pageMetadata } from "@/lib/pages";

type Props = PageProps<"/[lang]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "home");
}

export default async function HomePage({ params }: Props) {
  const lang = await readLang(params);
  const { home } = getDictionary(lang);

  return (
    <>
      {/* Giriş: geniş ekranda başlık, görselin solundaki boş alana oturur */}
      <section className="relative mx-auto max-w-[100rem] lg:p-6">
        <div className="px-5 pt-10 lg:absolute lg:left-6 lg:top-6 lg:z-10 lg:w-[38%] lg:p-[3.5vw]">
          <h1 className="text-[2.75rem] font-semibold leading-none tracking-tight md:text-7xl lg:text-[clamp(3rem,5.2vw,5.5rem)]">
            {home.title}
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">{home.text}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href={pageHref(lang, "systems")}>{home.primary}</ButtonLink>
            <ButtonLink href={pageHref(lang, "contact")} variant="secondary">
              {home.secondary}
            </ButtonLink>
          </div>
        </div>

        <Image
          src="/gorseller/ev-acik.webp"
          alt={home.imageAlt}
          width={1344}
          height={756}
          priority
          className="mt-8 aspect-square w-full object-cover object-[85%_50%] md:aspect-video lg:mt-0 lg:rounded-frame"
        />

        <div className="relative -mt-8 grid grid-cols-2 gap-3 px-5 lg:absolute lg:bottom-0 lg:right-14 lg:mt-0 lg:w-96 lg:px-0">
          <StatusCard icon={Lightbulb} label={home.lightLabel} value={home.lightValue} level={60} />
          <StatusCard icon={Thermometer} label={home.heatLabel} value="22°" level={70} />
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

      {/* İletişim çağrısı */}
      <section className="bg-secondary">
        <div className="container-site flex flex-col gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-28">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-6xl">{home.ctaTitle}</h2>
          <ButtonLink href={pageHref(lang, "contact")}>{home.secondary}</ButtonLink>
        </div>
      </section>
    </>
  );
}
