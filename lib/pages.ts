import type { Metadata } from "next";
import { getDictionary, type Lang } from "@/lib/i18n";

// Menü sırası ve adresler. Adresin son kısmı iki dilde aynı olduğu için
// dil düğmesi yalnız baştaki /tr/ ya da /en/ kısmını değiştirir.
export const pages = [
  { key: "home", path: "" },
  { key: "systems", path: "akilli-sistemler/" },
  { key: "day", path: "bir-gun/" },
  { key: "about", path: "hakkimizda/" },
  { key: "contact", path: "iletisim/" },
] as const;

export type PageKey = (typeof pages)[number]["key"];

export function pageHref(lang: Lang, key: PageKey) {
  const page = pages.find((item) => item.key === key)!;
  return `/${lang}/${page.path}`;
}

// Her sayfanın kendi başlığı, açıklaması, diğer dildeki karşılığı ve paylaşım kartı (Open Graph)
export function pageMetadata(lang: Lang, key: PageKey): Metadata {
  const texts = getDictionary(lang);
  const { metaTitle, metaDescription } = texts[key];
  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: pageHref(lang, key),
      languages: { tr: pageHref("tr", key), en: pageHref("en", key) },
    },
    openGraph: {
      type: "website",
      title: metaTitle,
      description: metaDescription,
      url: pageHref(lang, key),
      siteName: texts.site.name,
      locale: lang === "tr" ? "tr_TR" : "en_US",
      images: [{ url: "/gorseller/paylasim.jpg", width: 1200, height: 630, alt: texts.site.tagline }],
    },
    twitter: { card: "summary_large_image" },
  };
}
