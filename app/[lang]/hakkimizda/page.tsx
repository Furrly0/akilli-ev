import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { getDictionary, readLang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/pages";

type Props = PageProps<"/[lang]/hakkimizda">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "about");
}

export default async function AboutPage({ params }: Props) {
  const { about } = getDictionary(await readLang(params));
  return <PageIntro title={about.title} text={about.text} />;
}
