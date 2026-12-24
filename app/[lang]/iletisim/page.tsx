import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { getDictionary, readLang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/pages";

type Props = PageProps<"/[lang]/iletisim">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "contact");
}

export default async function ContactPage({ params }: Props) {
  const { contact } = getDictionary(await readLang(params));
  return <PageIntro title={contact.title} text={contact.text} />;
}
