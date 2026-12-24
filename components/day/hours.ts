import type { Lang } from "@/lib/i18n";

// Günün durakları. Hem sahneler hem gün çizgisi bu saatleri kullanır.
export const hours = ["07:00", "08:30", "12:30", "18:30", "21:00", "23:30"] as const;
export type Hour = (typeof hours)[number];

// Sahnenin sayfadaki adresi: "08:30" -> "saat-0830"
export function sceneId(hour: Hour) {
  return `saat-${hour.replace(":", "")}`;
}

// Türkçede saat noktayla yazılır: 08.30
export function showTime(time: string, lang: Lang) {
  return lang === "tr" ? time.replace(":", ".") : time;
}

// Gün çizgisindeki yer -> saat. 0 = 07:00, 1 = 08:30, 0.5 = ikisinin ortası
export function timeAt(position: number) {
  const from = Math.min(Math.floor(position), hours.length - 2);
  const start = toMinutes(hours[from]);
  const end = toMinutes(hours[from + 1]);
  const exact = start + (end - start) * (position - from);
  const minutes = Math.round(exact / 5) * 5; // 5 dakikalık adımlarla ilerler
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
}

function toMinutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function twoDigits(value: number) {
  return String(value).padStart(2, "0");
}
