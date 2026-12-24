// Evin durumu tek yerde durur: fotoğraf, tablet ve telefon hep buradan okur.
// Bu yüzden telefondan söndürülen ışık, fotoğraftaki evde de söner.
export const lampKeys = ["living", "kitchen", "stairs", "bedroom", "pool", "garden"] as const;
export const systemKeys = ["devices", "light", "climate", "security", "energy"] as const;
export const sceneKeys = ["home", "movie", "game", "night", "away"] as const;
export const roomKeys = ["living", "kitchen", "bedroom", "garden"] as const;

export type LampKey = (typeof lampKeys)[number];
export type SystemKey = (typeof systemKeys)[number];
export type RoomKey = (typeof roomKeys)[number];
export type SceneKey = (typeof sceneKeys)[number];

export type House = {
  // Işık
  lamps: Record<LampKey, number>; // parlaklık (%): 0 ise lamba sönük
  lamp: LampKey; // tablette ayarı görünen lamba
  cool: number; // ışığın rengi: 0 sıcak sarı, 100 soğuk beyaz
  // İklim
  heat: number; // hedef sıcaklık (°C)
  curtain: number; // perdenin o anda kapalı olan kısmı (%)
  curtainGoal: number; // perdenin gideceği yer (%)
  window: boolean; // salon penceresi açık mı
  // Güvenlik
  locked: boolean; // dış kapı kilitli mi
  guard: "home" | "away"; // evde biri var mı: hangi sensörler nöbette
  alarm: null | "window" | "motion"; // alarmı ne çaldırdı
  camera: boolean; // bahçe kamerasının görüntüsü açık mı
  // Enerji
  hour: number; // günün saati (6-22): güneş buna göre üretir
  cloud: boolean; // güneşin önünde bulut var mı
  grid: boolean; // şebeke elektriği var mı
  car: boolean; // araba şarjda mı
  oven: boolean; // fırın çalışıyor mu
  // Cihazlar
  vacuum: Robot; // robot süpürge
  mower: Robot; // çim biçme robotu
  tv: "off" | "film" | "game"; // televizyonda ne var ("game": oyun konsolu bağlı)
  music: boolean; // hoparlör çalıyor mu
  volume: number; // sesi (%)
  lens: boolean; // iç kameraların kapağı açık mı
  washer: boolean; // çamaşır makinesi çalışıyor mu
  bell: boolean; // kapı zili çalıyor mu
};

// Robotun hâli: yuvasında, çalışıyor ya da duraklatıldı
export type Robot = "dock" | "running" | "paused";

// Bütün lambalar sönük: "İyi geceler", "Evden çık" ve "Hepsini söndür" bunu kullanır
export const allOff: House["lamps"] = { living: 0, kitchen: 0, stairs: 0, bedroom: 0, pool: 0, garden: 0 };

// Sahnenin değiştirmediği şeyler: saat, hava, şebeke, araba, pencere ve çamaşır (yarıda kesilmez)
type SceneHouse = Omit<
  House,
  "lamp" | "curtain" | "window" | "alarm" | "camera" | "hour" | "cloud" | "grid" | "car" | "washer" | "bell"
>;

// Sahne: tek dokunuşla değişen her şey. Bir cihaz yazılmazsa TypeScript hata verir,
// böylece "İyi geceler" deyince açık kalan bir şey olmaz.
export const scenes: Record<SceneKey, SceneHouse> = {
  home: {
    lamps: { living: 80, kitchen: 75, stairs: 60, bedroom: 0, pool: 70, garden: 80 },
    cool: 20,
    heat: 22,
    curtainGoal: 0,
    locked: true,
    guard: "home",
    oven: false,
    vacuum: "dock",
    mower: "dock",
    tv: "off",
    music: true,
    volume: 40,
    lens: false,
  },
  movie: {
    lamps: { living: 10, kitchen: 0, stairs: 10, bedroom: 0, pool: 0, garden: 0 },
    cool: 0,
    heat: 22,
    curtainGoal: 100,
    locked: true,
    guard: "home",
    oven: false,
    vacuum: "dock",
    mower: "dock",
    tv: "film",
    music: false,
    volume: 60,
    lens: false,
  },
  game: {
    lamps: { living: 25, kitchen: 0, stairs: 0, bedroom: 0, pool: 0, garden: 0 },
    cool: 60,
    heat: 21,
    curtainGoal: 100,
    locked: true,
    guard: "home",
    oven: false,
    vacuum: "dock",
    mower: "dock",
    tv: "game",
    music: false,
    volume: 60,
    lens: false,
  },
  night: {
    lamps: allOff,
    cool: 0,
    heat: 19,
    curtainGoal: 100,
    locked: true,
    guard: "home",
    oven: false,
    vacuum: "dock",
    mower: "dock",
    tv: "off",
    music: false,
    volume: 20,
    lens: false,
  },
  // Ev boşken süpürge çıkar, iç kameraların kapağı açılır
  away: {
    lamps: allOff,
    cool: 20,
    heat: 17,
    curtainGoal: 100,
    locked: true,
    guard: "away",
    oven: false,
    vacuum: "running",
    mower: "running",
    tv: "off",
    music: false,
    volume: 40,
    lens: true,
  },
};

// Sayfa açılınca yalnız salon yanar; öbür lambaları ziyaretçi yakar
export const startHouse: House = {
  lamps: { living: 75, kitchen: 0, stairs: 0, bedroom: 0, pool: 0, garden: 0 },
  lamp: "living",
  cool: 20,
  heat: 21,
  curtain: 0,
  curtainGoal: 0,
  window: false,
  locked: false,
  guard: "home",
  alarm: null,
  camera: false,
  hour: 13,
  cloud: false,
  grid: true,
  car: true,
  oven: false,
  vacuum: "dock",
  mower: "dock",
  tv: "off",
  music: false,
  volume: 40,
  lens: false,
  washer: false,
  bell: false,
};
