import { allOff, scenes, type House, type LampKey } from "../state";
import type { Automation } from "./types";

// Lambaların bir kısmını değiştirir, öbürlerine dokunmaz
const lamps = (part: Partial<Record<LampKey, number>>) => (house: House) => ({ lamps: { ...house.lamps, ...part } });

// Her otomasyon: önce tetikleyici, sonra evin kendiliğinden yaptıkları
export const automations: Automation[] = [
  {
    key: "movie",
    stop: "living",
    steps: [
      { wait: 0, change: { curtainGoal: 100, tv: "off", bell: false } },
      { wait: 1400, change: { lamps: scenes.movie.lamps } },
      { wait: 1400, change: scenes.movie },
    ],
  },
  {
    key: "movieBell",
    stop: "living",
    focus: { x: 69, y: 53, zoom: 1.4 },
    steps: [
      { wait: 0, change: (house) => ({ tv: "film", music: false, bell: false, curtainGoal: 100, lamps: { ...house.lamps, living: scenes.movie.lamps.living } }) },
      { wait: 2600, change: { bell: true } },
      { wait: 900, change: lamps({ living: 35 }) },
    ],
  },
  {
    key: "hood",
    stop: "kitchen",
    focus: { x: 71, y: 50, zoom: 1.8 },
    steps: [
      { wait: 0, change: (house) => ({ hob: true, lamps: { ...house.lamps, kitchen: 35 } }) }, // loşta buhar daha iyi görünür
      { wait: 1600 },
      { wait: 5000, change: { hob: false } },
    ],
  },
  {
    key: "ovenLeft",
    stop: "kitchen",
    focus: { x: 44, y: 54, zoom: 1.7 },
    steps: [
      { wait: 0, change: (house) => ({ oven: true, lamps: { ...house.lamps, kitchen: 60 } }) },
      { wait: 3200, change: { guard: "away", locked: true, lens: true, lamps: allOff } },
      { wait: 2200, change: { oven: false } },
    ],
  },
  {
    key: "goodNight",
    stop: "bedroom",
    steps: [
      { wait: 0, change: lamps({ bedroom: 0, bedside: 70 }) },
      { wait: 1500, change: (house) => ({ ...scenes.night, lamps: { ...allOff, bedside: house.lamps.bedside } }) },
      { wait: 1800, change: { lamps: allOff } },
    ],
  },
  {
    key: "nightWalk",
    stop: "bedroom",
    focus: { x: 63, y: 74, zoom: 1.4 },
    steps: [
      { wait: 0, change: { lamps: allOff, nightPath: false } },
      { wait: 1300, change: { nightPath: true } },
      { wait: 1500, change: lamps({ bath: 8 }) },
    ],
  },
  {
    key: "bedtime",
    stop: "kids",
    steps: [
      { wait: 0, change: (house) => ({ kidsBlind: true, lullaby: false, lamps: { ...house.lamps, kids: 60, kidsNight: 0 } }) },
      { wait: 3200, change: lamps({ kids: 0, kidsNight: 50 }) },
      { wait: 1800, change: { lullaby: true } },
    ],
  },
  {
    key: "gardenEvening",
    stop: "garden",
    steps: [
      { wait: 0, change: (house) => ({ mower: "running", lamps: { ...house.lamps, garden: 0, pool: 0 } }) },
      { wait: 3600, change: lamps({ garden: 80 }) },
      { wait: 1500, change: lamps({ pool: 80 }) },
      { wait: 1500, change: { mower: "dock" } },
    ],
  },
  {
    key: "fog",
    stop: "bath",
    focus: { x: 38, y: 42, zoom: 1.3 },
    steps: [
      { wait: 0, change: (house) => ({ shower: true, lamps: { ...house.lamps, bath: 75 } }) },
      { wait: 2500 },
      { wait: 4000, change: { shower: false } },
    ],
  },
  {
    key: "warmTowel",
    stop: "bath",
    focus: { x: 37.5, y: 52, zoom: 1.6 },
    steps: [
      { wait: 0, change: (house) => ({ towelRail: false, lamps: { ...house.lamps, bath: 0 } }) },
      { wait: 1200, change: { towelRail: true } },
      { wait: 2000, change: lamps({ bath: 60 }) },
    ],
  },
  {
    key: "bellAway",
    stop: "hall",
    focus: { x: 49, y: 50, zoom: 1.7 },
    steps: [
      { wait: 0, change: { guard: "away", locked: true, lens: true, bell: false, lamps: allOff } },
      { wait: 1400, change: { bell: true } },
      { wait: 1300, change: lamps({ hall: 70 }) },
    ],
  },
  {
    key: "powerCut",
    stop: "utility",
    focus: { x: 51, y: 60, zoom: 1.7 },
    steps: [
      { wait: 0, change: (house) => ({ grid: false, lamps: { ...house.lamps, utility: 0 } }) },
      { wait: 900, change: lamps({ utility: 60 }) },
      { wait: 4500, change: (house) => ({ grid: true, lamps: { ...house.lamps, utility: 80 } }) },
    ],
  },
  {
    key: "leakStop",
    stop: "utility",
    focus: { x: 65, y: 97, zoom: 1.5 },
    steps: [
      { wait: 0, change: (house) => ({ washer: true, leak: false, lamps: { ...house.lamps, utility: 80 } }) },
      { wait: 2200, change: { leak: true } },
      { wait: 2600 },
    ],
  },
  {
    key: "carLeaves",
    stop: "carport",
    steps: [
      { wait: 0, change: (house) => ({ carOut: house.myCar }) },
      { wait: 1800, change: scenes.away },
      { wait: 1200 },
    ],
  },
  {
    key: "carHome",
    stop: "carport",
    // Kilidi açmaz, nöbeti kapatmaz: onlar kapıda siz tanınınca olur
    steps: [
      { wait: 0, change: (house) => ({ carOut: house.myCar, lamps: { ...house.lamps, garden: 0, hall: 0 } }) },
      { wait: 4000, change: (house) => ({ heat: 22, lamps: { ...house.lamps, garden: 80, hall: 70 } }) },
      { wait: 2200, change: { carOut: null } },
      { wait: 4000, change: { car: true } },
    ],
  },
];
