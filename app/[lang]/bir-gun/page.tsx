import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { getDictionary, readLang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/pages";

type Props = PageProps<"/[lang]/bir-gun">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "day");
}

export default async function DayPage({ params }: Props) {
  const { day } = getDictionary(await readLang(params));
  return <PageIntro title={day.title} text={day.text} />;
}
