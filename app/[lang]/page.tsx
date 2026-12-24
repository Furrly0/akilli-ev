import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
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
    <section className="container-site pt-16 md:pt-24">
      <h1 className="max-w-3xl text-4xl font-semibold md:text-6xl">{home.title}</h1>
      <p className="mt-6 max-w-xl text-lg text-muted">{home.text}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href={pageHref(lang, "systems")}>{home.primary}</ButtonLink>
        <ButtonLink href={pageHref(lang, "contact")} variant="secondary">
          {home.secondary}
        </ButtonLink>
      </div>
    </section>
  );
}
