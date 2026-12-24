import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/Button";
import { PageIntro } from "@/components/PageIntro";
import { getDictionary, readLang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { pageHref } from "@/lib/pages";

type Props = PageProps<"/[lang]/hakkimizda">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "about");
}

export default async function AboutPage({ params }: Props) {
  const lang = await readLang(params);
  const { about, home } = getDictionary(lang);

  return (
    <>
      <PageIntro title={about.title} text={about.text} />

      {/* Hanea Evleri: sitenin yukarıdan görünüşü */}
      <section className="dark-zone bg-dark text-on-dark">
        <div className="container-site py-20 lg:py-28">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 className="text-4xl font-semibold tracking-tight md:text-6xl">{about.placeTitle}</h2>
            <p className="max-w-lg text-lg">{about.placeText}</p>
          </div>
          <Image
            src="/gorseller/site.webp"
            alt={about.placeImageAlt}
            width={1344}
            height={756}
            className="mt-14 aspect-4/3 w-full rounded-card object-cover md:aspect-video lg:rounded-frame"
          />
        </div>
      </section>

      {/* Üç ilke: kart yerine düz satırlar */}
      <section className="container-site py-20 lg:py-28">
        <h2 className="text-4xl font-semibold tracking-tight md:text-6xl">{about.rulesTitle}</h2>
        <ul className="mt-12">
          {about.rules.map((rule) => (
            <li key={rule.title} className="grid gap-3 border-t-2 border-text py-8 lg:grid-cols-2 lg:py-10">
              <h3 className="text-3xl font-semibold md:text-4xl">{rule.title}</h3>
              <p className="max-w-lg text-lg text-muted">{rule.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-secondary">
        <div className="container-site flex flex-col items-start gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-28">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-6xl">{about.ctaTitle}</h2>
          <ButtonLink href={pageHref(lang, "contact")}>{home.secondary}</ButtonLink>
        </div>
      </section>
    </>
  );
}
