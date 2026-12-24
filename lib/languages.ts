// Sitedeki diller. Metin dosyalarından ayrı durur ki menü, bütün metinleri tarayıcıya indirmesin.
export const languages = ["tr", "en"] as const;
export type Lang = (typeof languages)[number];
