import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { Change } from "../HouseProvider";
import type { DeviceKey } from "../devices/devices";
import type { House, LampKey, ToggleKey } from "../state";

// Gezintinin durakları. Yeni oda eklemek: buraya ad, rooms.ts'e kayıt, tour.json'a metin.
export const stopKeys = ["hall", "living", "kitchen", "study", "utility", "bedroom", "kids", "bath", "garden", "carport"] as const;
export type StopKey = (typeof stopKeys)[number];

// Fotoğrafın üstüne binen görsel (ör. perde). box: yeri, fotoğrafın yüzdesi olarak
export type Layer = {
  src: string;
  box: { left: number; top: number; width: number; height: number };
  opacity: (house: House) => number; // 0 görünmez, 1 tam
  closed: (house: House) => number; // perde gibi iki yandan ortaya kapanır: 0 açık, 1 kapalı
};

// Eşyaya dokununca ne ayarlanır
export type Control =
  | { kind: "lamp"; lamp: LampKey }
  | { kind: "device"; device: DeviceKey } // evin öbür sayfasındaki hazır ayar
  | { kind: "toggle"; toggle: ToggleKey }
  | { kind: "heat"; byWindow?: boolean } // byWindow: pencere açılınca bekler
  | { kind: "lock" }
  | { kind: "bell" };

export type ThingKey =
  | "hallLamp" | "lock" | "bell" | "hallCamera" | "radiator"
  | "livingLamp" | "curtain" | "tv" | "speaker" | "heater"
  | "kitchenLamp" | "oven" | "hob"
  | "battery" | "washer" | "leak"
  | "bedroomLamp" | "bedside" | "nightPath"
  | "bathLamp" | "shower" | "towelRail"
  | "kidsLamp" | "kidsNight" | "kidsBlind" | "lullaby"
  | "studyLamp" | "desk" | "monitor" | "studyBlind"
  | "gardenLamp" | "poolLamp" | "mower" | "patioHeater" | "heatPump"
  | "charger";

// Odadaki eşya: adı tour.json'da, x ve y fotoğrafın yüzdesi
export type Thing = { key: ThingKey; x: number; y: number; Icon: LucideIcon; control: Control };

// Fotoğrafta görünen geçit: kamera oraya yaklaşır
export type Door = { to: StopKey; x: number; y: number };

export type Stop = {
  dark?: string; // ışıkları kapalı fotoğraf (otoparkta yok)
  lit: string; // ışıkları açık fotoğraf
  lamp?: LampKey; // odanın tavan ışığı: lit fotoğrafın saydamlığı
  layers: Layer[];
  Visual: ComponentType; // hareketli çizimler: ekran, buhar, su, sıcak hava
  things: Thing[];
  doors: Door[];
};

// Otomasyon: adımlar sırayla çalışır, her adımın cümlesi tour.json'dadır
export type AutomationKey =
  | "movie" | "movieBell" | "hood" | "ovenLeft" | "nightWalk" | "goodNight"
  | "fog" | "warmTowel" | "bellAway" | "powerCut" | "leakStop" | "carHome" | "carLeaves" | "bedtime" | "gardenEvening";
export type Step = { wait: number; change?: Change }; // wait: önceki adımdan sonra kaç ms beklenir
export type Focus = { x: number; y: number; zoom: number }; // kamera fotoğrafın neresine, kaç kat yaklaşır
export type Automation = { key: AutomationKey; stop: StopKey; focus?: Focus; steps: Step[] };
