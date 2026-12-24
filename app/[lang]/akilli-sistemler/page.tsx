import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { getDictionary, readLang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/pages";

type Props = PageProps<"/[lang]/akilli-sistemler">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "systems");
}

export default async function SystemsPage({ params }: Props) {
  const { systems } = getDictionary(await readLang(params));
  return <PageIntro title={systems.title} text={systems.text} />;
}
