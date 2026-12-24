import { notFound } from "next/navigation";
import en from "@/content/en.json";
import tr from "@/content/tr.json";

export const languages = ["tr", "en"] as const;
export type Lang = (typeof languages)[number];
export const defaultLang: Lang = "tr";

// İki dosyanın anahtarları aynı olmalı: eksik çeviri varsa TypeScript hata verir.
const dictionaries: Record<Lang, typeof tr> = { tr, en };

export function isLang(value: string): value is Lang {
  return languages.some((lang) => lang === value);
}

export function getDictionary(lang: Lang) {
  return dictionaries[lang];
}

// Adresteki dili okur: /tr/... -> "tr"
export async function readLang(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
}
