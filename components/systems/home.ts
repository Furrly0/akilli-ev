// Kontrol panelinin verisi: odalar, senaryolar ve görünümler.
export const roomKeys = ["living", "kitchen", "bedroom"] as const;
export const scenarioKeys = ["morning", "away", "movie", "night"] as const;
export const viewKeys = ["owner", "family", "guest"] as const;

export type RoomKey = (typeof roomKeys)[number];
export type ScenarioKey = (typeof scenarioKeys)[number];
export type View = (typeof viewKeys)[number];

// light: ışık açık mı, level: parlaklık (%), heat: sıcaklık, blind: perde açık mı
export type Room = { light: boolean; level: number; heat: number; blind: boolean };

// dark: dışarısı karanlık mı (Film ve Gece akşam saatidir)
export type Home = { dark: boolean; rooms: Record<RoomKey, Room> };

export const heatLimits = { min: 16, max: 28 };

export const scenarios: Record<ScenarioKey, Home> = {
  morning: {
    dark: false,
    rooms: {
      living: { light: true, level: 60, heat: 22, blind: true },
      kitchen: { light: true, level: 80, heat: 22, blind: true },
      bedroom: { light: true, level: 40, heat: 21, blind: true },
    },
  },
  away: {
    dark: false,
    rooms: {
      living: { light: false, level: 60, heat: 17, blind: false },
      kitchen: { light: false, level: 80, heat: 17, blind: false },
      bedroom: { light: false, level: 40, heat: 17, blind: false },
    },
  },
  movie: {
    dark: true,
    rooms: {
      living: { light: true, level: 15, heat: 23, blind: false },
      kitchen: { light: false, level: 60, heat: 21, blind: false },
      bedroom: { light: false, level: 40, heat: 20, blind: false },
    },
  },
  night: {
    dark: true,
    rooms: {
      living: { light: false, level: 30, heat: 18, blind: false },
      kitchen: { light: false, level: 60, heat: 18, blind: false },
      bedroom: { light: false, level: 20, heat: 19, blind: false },
    },
  },
};
