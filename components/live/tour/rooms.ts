import {
  AirVent, Bath, BatteryCharging, BellRing, Blinds, Cctv, CookingPot, Droplets, Heater, Lamp, LampCeiling,
  Lock, Microwave, Moon, PlugZap, ShowerHead, Speaker, Tv, WashingMachine,
} from "lucide-react";
import type { House } from "../state";
import type { Layer, Stop, StopKey } from "./types";
import { BathVisual } from "./visuals/BathVisual";
import { BedroomVisual } from "./visuals/BedroomVisual";
import { CarportVisual } from "./visuals/CarportVisual";
import { HallVisual } from "./visuals/HallVisual";
import { KitchenVisual } from "./visuals/KitchenVisual";
import { LivingVisual } from "./visuals/LivingVisual";
import { UtilityVisual } from "./visuals/UtilityVisual";

// Odaların bütün bilgisi burada: fotoğraflar, eşyaların yeri ve hangi kapı nereye çıkar.
// x ve y fotoğrafın yüzdesidir (soldan, yukarıdan).
const photos = (key: StopKey) => ({ dark: `/gorseller/oda/${key}-kapali.avif`, lit: `/gorseller/oda/${key}-acik.avif` });

// Salonun perdesi: ışıksız kumaşın üstünde ışıklı kumaş durur, ikisi birlikte kapanır
const curtainBox = { left: 6.7, top: 7.94, width: 45.83, height: 80.69 };
const closed = (house: House) => house.curtain / 100;
const livingCurtain: Layer[] = [
  { src: "/gorseller/oda/living-perde-kapali.avif", box: curtainBox, opacity: () => 1, closed },
  { src: "/gorseller/oda/living-perde-acik.avif", box: curtainBox, opacity: (house) => house.lamps.living / 100, closed },
];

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
      { key: "radiator", x: 62.7, y: 62, Icon: Heater, control: { kind: "heat" } },
      { key: "hallCamera", x: 67.3, y: 24, Icon: Cctv, control: { kind: "device", device: "indoor" } },
    ],
    doors: [
      { to: "carport", x: 40, y: 52 },
      { to: "living", x: 92, y: 88 },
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
      { key: "heater", x: 20.5, y: 84, Icon: AirVent, control: { kind: "heat" } },
    ],
    doors: [
      { to: "bedroom", x: 89, y: 45 },
      { to: "kitchen", x: 94, y: 86 },
    ],
  },
  kitchen: {
    ...photos("kitchen"),
    lamp: "kitchen",
    layers: [],
    Visual: KitchenVisual,
    things: [
      { key: "kitchenLamp", x: 54.5, y: 38, Icon: LampCeiling, control: { kind: "lamp", lamp: "kitchen" } },
      { key: "oven", x: 44.3, y: 46, Icon: Microwave, control: { kind: "device", device: "oven" } },
      { key: "hob", x: 72, y: 69, Icon: CookingPot, control: { kind: "toggle", toggle: "hob" } },
      { key: "radiator", x: 87.2, y: 80.7, Icon: Heater, control: { kind: "heat" } },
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
      { key: "radiator", x: 18, y: 83, Icon: Heater, control: { kind: "heat" } },
    ],
    doors: [{ to: "kitchen", x: 92, y: 90 }],
  },
  bedroom: {
    ...photos("bedroom"),
    lamp: "bedroom",
    layers: [],
    Visual: BedroomVisual,
    things: [
      { key: "bedroomLamp", x: 66, y: 13.6, Icon: LampCeiling, control: { kind: "lamp", lamp: "bedroom" } },
      { key: "bedside", x: 79, y: 50, Icon: Lamp, control: { kind: "lamp", lamp: "bedside" } },
      { key: "nightPath", x: 62, y: 76, Icon: Moon, control: { kind: "toggle", toggle: "nightPath" } },
      { key: "radiator", x: 26.6, y: 53, Icon: Heater, control: { kind: "heat" } },
    ],
    doors: [
      { to: "bath", x: 49.6, y: 58 },
      { to: "living", x: 36, y: 72 },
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
