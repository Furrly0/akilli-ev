import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { DayTeaser } from "@/components/home/DayTeaser";
import { HouseTour } from "@/components/home/HouseTour";
import { SitePlan } from "@/components/SitePlan";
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
      {/* Açılış, eve uçuş ve ev turu: tek yapışkan sahne */}
      <HouseTour
        lang={lang}
        home={home}
        t={tour[lang]}
        links={{ systems: pageHref(lang, "systems"), contact: pageHref(lang, "contact") }}
      />

      {/* Koyu bant: tek cümle ve sitenin planı. "Turu geç" bağlantısı buraya gelir */}
      <section
        id="tur-sonu"
        className="dark-zone relative scroll-mt-18 overflow-hidden bg-primary text-on-primary"
      >
        <SitePlan className="absolute -right-40 top-1/2 hidden h-auto w-184 -translate-y-1/2 text-secondary opacity-40 min-[1400px]:block" />
        <div className="container-site relative py-24 lg:py-36">
          <h2 className="max-w-4xl text-[2.5rem] font-semibold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
            {home.statement}
          </h2>
          <p className="mt-8 max-w-lg text-lg">{home.statementText}</p>
        </div>
      </section>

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
