import texts from "@/content/live/rules.json";
import type { Lang } from "@/lib/i18n";

export type RuleTexts = typeof texts.tr & typeof texts.en;
export const ruleTexts: Record<Lang, RuleTexts> = texts;

export type When = keyof RuleTexts["when"];
export type Device = keyof RuleTexts["device"];
export type Action = keyof RuleTexts["action"];
export type Rule = { when: When; device: Device; action: Action };

// Denenen kural ve o anda hangi adımda olduğu
export type Run = { id: number; rule: Rule; step: "trigger" | "changing" | "done"; offline: boolean };

export const whenKeys: When[] = ["sunset", "leave", "movie", "bed"];
export const deviceKeys: Device[] = ["living", "garden", "pool", "curtain", "door"];

// Her cihazın yapabildikleri. Kapıyı açan bir seçenek bilerek yok.
export const actionsOf: Record<Device, Action[]> = {
  living: ["on", "dim", "off"],
  garden: ["on", "dim", "off"],
  pool: ["on", "dim", "off"],
  curtain: ["close", "open"],
  door: ["lock"],
};

// Lambanın kuraldan önceki ve sonraki parlaklığı (%)
export const lampLevels = {
  on: { before: 0, after: 80 },
  dim: { before: 90, after: 25 },
  off: { before: 80, after: 0 },
};

export const readyRules: Rule[] = [
  { when: "movie", device: "curtain", action: "close" },
  { when: "leave", device: "door", action: "lock" },
];

// Kelimelerin sırası dile göre değişir: "salon ışığı yansın" ama "turn on the light"
export const wordOrder: Record<Lang, ("device" | "action")[]> = {
  tr: ["device", "action"],
  en: ["action", "device"],
};

export function sentenceOf(rule: Rule, lang: Lang) {
  const t = ruleTexts[lang];
  const words = { device: t.device[rule.device], action: t.action[rule.action] };
  const [second, third] = wordOrder[lang];
  return `${t.when[rule.when]}${lang === "en" ? "," : ""} ${words[second]} ${words[third]}.`;
}
