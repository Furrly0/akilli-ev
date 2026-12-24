import data from "@/content/finder.json";
import type { Lang } from "@/lib/i18n";

// Bir dilde eksik anahtar kalırsa TypeScript hata verir
export type FinderTexts = typeof data.tr & typeof data.en;

export const finderTexts: Record<Lang, FinderTexts> = data;
