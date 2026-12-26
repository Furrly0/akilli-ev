import {
  AirVent, Bath, BatteryCharging, BellRing, Blinds, Cctv, CookingPot, Droplets, Fan, Heater, Lamp, LampCeiling, LampDesk,
  Lightbulb, Lock, Microwave, Monitor, Moon, PlugZap, ShowerHead, Speaker, Sprout, Tv, WashingMachine, Waves,
} from "lucide-react";
import { livingCurtain, photos } from "./photos";
import type { Stop, StopKey } from "./types";
import { BathVisual } from "./visuals/BathVisual";
import { BedroomVisual } from "./visuals/BedroomVisual";
import { CarportVisual } from "./visuals/CarportVisual";
import { GardenVisual } from "./visuals/GardenVisual";
import { HallVisual } from "./visuals/HallVisual";
import { KidsVisual } from "./visuals/KidsVisual";
import { KitchenVisual } from "./visuals/KitchenVisual";
import { LivingVisual } from "./visuals/LivingVisual";
import { StudyVisual } from "./visuals/StudyVisual";
import { UtilityVisual } from "./visuals/UtilityVisual";

// Odaların bütün bilgisi burada: fotoğraflar, eşyaların yeri ve hangi kapı nereye çıkar.
// x ve y fotoğrafın yüzdesidir (soldan, yukarıdan).
export const rooms: Record<StopKey, Stop> = {
  hall: {
    ...photos("hall"),
    lamp: "hall",
    layers: [],
    Visual: HallVisual,
    things: [
      { key: "hallLamp", x: 60.3, y: 17, Icon: LampCeiling, control: { kind: "lamp", lamp: "hall" } },
      { key: "lock", x: 46.4, y: 55, Icon: Lock, control: { kind: "lock" } },
      { key: "bell", x: 53.2, y: 38, Icon: BellRing, control: { kind: "bell" } },
      { key: "radiator", x: 62.7, y: 71, Icon: Heater, control: { kind: "heat" } },
      { key: "hallCamera", x: 67.3, y: 24, Icon: Cctv, control: { kind: "device", device: "indoor" } },
    ],
    doors: [
      { to: "carport", x: 40, y: 52 },
      { to: "utility", x: 11, y: 60 },
      { to: "living", x: 62, y: 92 },
      { to: "bedroom", x: 90, y: 74 },
    ],
  },
  living: {
    ...photos("living"),
    lamp: "living",
    layers: livingCurtain,
    Visual: LivingVisual,
    things: [
      { key: "livingLamp", x: 63.3, y: 13.4, Icon: LampCeiling, control: { kind: "lamp", lamp: "living" } },
      { key: "curtain", x: 13.4, y: 40, Icon: Blinds, control: { kind: "device", device: "curtain" } },
      { key: "tv", x: 69.5, y: 43, Icon: Tv, control: { kind: "device", device: "tv" } },
      { key: "speaker", x: 57, y: 81, Icon: Speaker, control: { kind: "device", device: "speaker" } },
      { key: "heater", x: 20.5, y: 84, Icon: AirVent, control: { kind: "heat", byWindow: true } },
    ],
    doors: [
      { to: "bedroom", x: 89, y: 56 },
      { to: "garden", x: 25, y: 55 },
      { to: "study", x: 38, y: 93 },
      { to: "hall", x: 66, y: 93 },
      { to: "kitchen", x: 94, y: 86 },
    ],
  },
  kitchen: {
    ...photos("kitchen"),
    lamp: "kitchen",
    layers: [],
    Visual: KitchenVisual,
    things: [
      { key: "kitchenLamp", x: 54.5, y: 33, Icon: LampCeiling, control: { kind: "lamp", lamp: "kitchen" } },
      { key: "oven", x: 44.3, y: 46, Icon: Microwave, control: { kind: "device", device: "oven" } },
      { key: "hob", x: 72, y: 59, Icon: CookingPot, control: { kind: "toggle", toggle: "hob" } },
      { key: "radiator", x: 87.2, y: 84, Icon: Heater, control: { kind: "heat" } },
    ],
    doors: [{ to: "living", x: 14, y: 55 }],
  },
  utility: {
    ...photos("utility"),
    lamp: "utility",
    layers: [],
    Visual: UtilityVisual,
    things: [
      { key: "battery", x: 50, y: 83, Icon: BatteryCharging, control: { kind: "toggle", toggle: "grid" } },
      { key: "leak", x: 60, y: 50, Icon: Droplets, control: { kind: "toggle", toggle: "leak" } },
      { key: "washer", x: 71.7, y: 75.4, Icon: WashingMachine, control: { kind: "device", device: "washer" } },
      { key: "radiator", x: 18, y: 74, Icon: Heater, control: { kind: "heat" } },
    ],
    doors: [{ to: "hall", x: 92, y: 90 }],
  },
  bedroom: {
    ...photos("bedroom"),
    lamp: "bedroom",
    layers: [],
    Visual: BedroomVisual,
    things: [
      { key: "bedroomLamp", x: 66, y: 13.6, Icon: LampCeiling, control: { kind: "lamp", lamp: "bedroom" } },
      { key: "bedside", x: 79, y: 50, Icon: Lamp, control: { kind: "lamp", lamp: "bedside" } },
      { key: "nightPath", x: 72, y: 76, Icon: Moon, control: { kind: "toggle", toggle: "nightPath" } },
      { key: "radiator", x: 26.6, y: 53, Icon: Heater, control: { kind: "heat" } },
    ],
    doors: [
      { to: "bath", x: 49.6, y: 58 },
      { to: "living", x: 36, y: 72 },
      { to: "kids", x: 88, y: 92 },
    ],
  },
  kids: {
    ...photos("kids"),
    lamp: "kids",
    layers: [],
    Visual: KidsVisual,
    things: [
      { key: "kidsLamp", x: 64.5, y: 11.4, Icon: LampCeiling, control: { kind: "lamp", lamp: "kids" } },
      { key: "kidsBlind", x: 50, y: 24.5, Icon: Blinds, control: { kind: "toggle", toggle: "kidsBlind" } },
      { key: "kidsNight", x: 38.6, y: 57, Icon: Moon, control: { kind: "lamp", lamp: "kidsNight" } },
      { key: "lullaby", x: 41.2, y: 70, Icon: Speaker, control: { kind: "toggle", toggle: "lullaby" } },
      { key: "radiator", x: 50, y: 66, Icon: Heater, control: { kind: "heat" } },
    ],
    doors: [{ to: "bedroom", x: 50, y: 93 }],
  },
  study: {
    ...photos("study"),
    lamp: "study",
    layers: [],
    Visual: StudyVisual,
    things: [
      { key: "studyLamp", x: 63.3, y: 19.7, Icon: LampCeiling, control: { kind: "lamp", lamp: "study" } },
      { key: "studyBlind", x: 43.3, y: 32.4, Icon: Blinds, control: { kind: "toggle", toggle: "studyBlind" } },
      { key: "monitor", x: 21.4, y: 56, Icon: Monitor, control: { kind: "toggle", toggle: "monitor" } },
      { key: "desk", x: 28, y: 48, Icon: LampDesk, control: { kind: "lamp", lamp: "desk" } },
      { key: "radiator", x: 60.7, y: 53, Icon: Heater, control: { kind: "heat" } },
    ],
    doors: [
      { to: "garden", x: 43.5, y: 60 },
      { to: "living", x: 50, y: 93 },
    ],
  },
  garden: {
    ...photos("garden"),
    lamp: "garden",
    layers: [],
    Visual: GardenVisual,
    things: [
      { key: "gardenLamp", x: 75.9, y: 83, Icon: Lightbulb, control: { kind: "lamp", lamp: "garden" } },
      { key: "poolLamp", x: 31.2, y: 80, Icon: Waves, control: { kind: "lamp", lamp: "pool" } },
      { key: "mower", x: 95.6, y: 84, Icon: Sprout, control: { kind: "device", device: "mower" } },
      { key: "patioHeater", x: 49.2, y: 47, Icon: Heater, control: { kind: "toggle", toggle: "patioHeater" } },
      { key: "heatPump", x: 80, y: 69, Icon: Fan, control: { kind: "heat" } },
    ],
    doors: [
      { to: "living", x: 69, y: 55 },
      { to: "study", x: 50, y: 93 },
    ],
  },
  bath: {
    ...photos("bath"),
    lamp: "bath",
    layers: [],
    Visual: BathVisual,
    things: [
      { key: "bathLamp", x: 59.3, y: 9, Icon: LampCeiling, control: { kind: "lamp", lamp: "bath" } },
      { key: "shower", x: 22, y: 66, Icon: ShowerHead, control: { kind: "toggle", toggle: "shower" } },
      { key: "towelRail", x: 37.5, y: 48, Icon: Bath, control: { kind: "toggle", toggle: "towelRail" } },
    ],
    doors: [{ to: "bedroom", x: 92, y: 90 }],
  },
  carport: {
    lit: "/gorseller/oda/carport.avif",
    layers: [],
    Visual: CarportVisual,
    things: [{ key: "charger", x: 41.8, y: 50, Icon: PlugZap, control: { kind: "toggle", toggle: "car" } }],
    doors: [{ to: "hall", x: 8, y: 88 }],
  },
};
