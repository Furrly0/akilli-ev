import type { Lang } from "@/lib/languages";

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
