import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { SystemFinder } from "@/components/finder/SystemFinder";
import { finderTexts } from "@/components/finder/texts";
import { HouseProvider } from "@/components/live/HouseProvider";
import { LiveHouse } from "@/components/live/LiveHouse";
import { getHouseTexts } from "@/components/live/texts";
import { PageIntro } from "@/components/PageIntro";
import { RuleBuilder } from "@/components/rules/RuleBuilder";
import { SensorEye } from "@/components/sensor/SensorEye";
import { getDictionary, readLang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { pageHref } from "@/lib/pages";

type Props = PageProps<"/[lang]/akilli-sistemler">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "systems");
}

export default async function SystemsPage({ params }: Props) {
  const lang = await readLang(params);
  const { systems, home } = getDictionary(lang);

  return (
    <>
      <PageIntro title={systems.title} text={systems.text} />
      <HouseProvider>
        <LiveHouse t={getHouseTexts(lang)} />
        <SensorEye lang={lang} />
        <RuleBuilder lang={lang} />
      </HouseProvider>
      <SystemFinder t={finderTexts[lang]} contactHref={pageHref(lang, "contact")} />

      {/* İletişim çağrısı: metinler ana sayfayla ortak */}
      <section className="bg-secondary">
        <div className="container-site flex flex-col gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-28">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-6xl">{home.ctaTitle}</h2>
          <div>
            <ButtonLink href={pageHref(lang, "contact")}>{home.secondary}</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
