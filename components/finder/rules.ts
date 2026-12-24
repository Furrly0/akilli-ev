import type { FinderTexts } from "./texts";

// Seçenekler. Bu adlar adres çubuğunda da kullanılır: ?oda=3&oncelik=isik,guvenlik&ev=daire
export const systemKeys = ["isik", "iklim", "guvenlik", "enerji"] as const;
export const homeKeys = ["daire", "mustakil"] as const;
export const roomLimits = { min: 1, max: 6 };

export type SystemKey = (typeof systemKeys)[number];
export type HomeKey = (typeof homeKeys)[number];
export type Choices = { rooms: number; systems: SystemKey[]; home: HomeKey };

type Rule = {
  device: keyof FinderTexts["devices"];
  system: SystemKey;
  perRoom: number; // her oda için kaç tane
  extra: number; // oda sayısından bağımsız kaç tane
  houseOnly?: boolean; // yalnız müstakil evde önerilir
  set?: boolean; // "adet" yerine "takım" yazılır
};

// Adet = oda sayısı × perRoom + extra
const rules: Rule[] = [
  { device: "lamp", system: "isik", perRoom: 1, extra: 1 },
  { device: "motion", system: "isik", perRoom: 1, extra: 1 },
  { device: "blind", system: "isik", perRoom: 1, extra: 0 },
  { device: "led", system: "isik", perRoom: 0, extra: 1 },

  { device: "thermostat", system: "iklim", perRoom: 1, extra: 0 },
  { device: "air", system: "iklim", perRoom: 0, extra: 1 },

  { device: "lock", system: "guvenlik", perRoom: 0, extra: 1 },
  { device: "doorbell", system: "guvenlik", perRoom: 0, extra: 1 },
  { device: "valve", system: "guvenlik", perRoom: 0, extra: 1 },
  { device: "camera", system: "guvenlik", perRoom: 0, extra: 2, houseOnly: true },

  { device: "solar", system: "enerji", perRoom: 0, extra: 1, houseOnly: true, set: true },
  { device: "charger", system: "enerji", perRoom: 0, extra: 1 },
  { device: "washer", system: "enerji", perRoom: 0, extra: 1 },
  { device: "vacuum", system: "enerji", perRoom: 0, extra: 1 },
  { device: "pool", system: "enerji", perRoom: 0, extra: 1, houseOnly: true },
  { device: "mower", system: "enerji", perRoom: 0, extra: 1, houseOnly: true },
];

// Seçimlere uyan cihazlar ve adetleri
export function makeList({ rooms, systems, home }: Choices) {
  return rules
    .filter((rule) => systems.includes(rule.system))
    .filter((rule) => home === "mustakil" || !rule.houseOnly)
    .map((rule) => ({ ...rule, count: rooms * rule.perRoom + rule.extra }));
}
