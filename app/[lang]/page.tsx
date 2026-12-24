import { notFound } from "next/navigation";
import { getDictionary, isLang } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { home } = getDictionary(lang);

  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-4xl font-semibold md:text-6xl">{home.title}</h1>
      <p className="mt-6 text-lg text-muted">{home.text}</p>
    </main>
  );
}
