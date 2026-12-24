import data from "@/content/systems.json";
import type { Lang } from "@/lib/i18n";

// Bu sayfanın metinleri. "&" iki dilin bütün anahtarlarını ister:
// bir dilde eksik anahtar kalırsa TypeScript hata verir.
export type SystemsTexts = typeof data.tr & typeof data.en;
export type PanelTexts = SystemsTexts["panel"];

export const systemsTexts: Record<Lang, SystemsTexts> = data;
