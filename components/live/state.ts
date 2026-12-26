// Evin durumu tek yerde durur: fotoğraf, tablet ve telefon hep buradan okur.
// Bu yüzden telefondan söndürülen ışık, fotoğraftaki evde de söner.
export const photoLamps = ["living", "kitchen", "stairs", "bedroom", "pool", "garden"] as const; // ev fotoğrafında görünenler
export const lampKeys = [...photoLamps, "hall", "utility", "bath", "bedside", "kids", "kidsNight", "study", "desk"] as const; // gezintideki odalarla birlikte hepsi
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
  // Yalnız gezintide görünenler
  hob: boolean; // ocak yanıyor mu (davlumbaz ona bakar)
  shower: boolean; // duş açık mı (fan ona bakar)
  towelRail: boolean; // havlupan sıcak mı
  nightPath: boolean; // yatağın altındaki gece ışığı
  leak: boolean; // teknik odada su kaçağı var mı
  kidsBlind: boolean; // çocuk odasının storu inik mi
  studyBlind: boolean; // çalışma odasının storu inik mi
  lullaby: boolean; // çocuk odasındaki hoparlör ninni çalıyor mu
  monitor: boolean; // çalışma odasındaki ekran açık mı
  patioHeater: boolean; // kameriyenin ısıtıcısı yanıyor mu
  carOut: null | CarKey; // yolda olan araba
  myCar: CarKey; // otoparkta seçili araba
};

export const carKeys = ["suv", "sport", "sedan"] as const;
export type CarKey = (typeof carKeys)[number];

// Dokununca yalnız açılıp kapanan eşyalar
export type ToggleKey = "hob" | "shower" | "towelRail" | "nightPath" | "leak" | "grid" | "car" | BlindKey | "lullaby" | "monitor" | "patioHeater";
export type BlindKey = "kidsBlind" | "studyBlind";

// Robotun hâli: yuvasında, çalışıyor ya da duraklatıldı
export type Robot = "dock" | "running" | "paused";

// Bütün lambalar sönük: "İyi geceler", "Evden çık" ve "Hepsini söndür" bunu kullanır
export const allOff: House["lamps"] = {
  living: 0,
  kitchen: 0,
  stairs: 0,
  bedroom: 0,
  pool: 0,
  garden: 0,
  hall: 0,
  utility: 0,
  bath: 0,
  bedside: 0,
  kids: 0,
  kidsNight: 0,
  study: 0,
  desk: 0,
};

// Sahnenin değiştirmediği şeyler: saat, hava, şebeke, arabalar, pencere, su kaçağı ve çamaşır (yarıda kesilmez)
type SceneHouse = Omit<
  House,
  "lamp" | "curtain" | "window" | "alarm" | "camera" | "hour" | "cloud" | "grid" | "car" | "washer" | "bell" | "leak" | "carOut" | "myCar" | BlindKey
> &
  Partial<Pick<House, BlindKey>>; // stor yazılmazsa sahne ona dokunmaz

// Her sahnede kapanan eşyalar: ocak ve su açık unutulmaz
const resting = { hob: false, shower: false, towelRail: false, nightPath: false, lullaby: false, monitor: false, patioHeater: false };

// Sahne: tek dokunuşla değişen her şey. Bir cihaz yazılmazsa TypeScript hata verir,
// böylece "İyi geceler" deyince açık kalan bir şey olmaz.
export const scenes: Record<SceneKey, SceneHouse> = {
  home: {
    lamps: { ...allOff, living: 80, kitchen: 75, stairs: 60, pool: 70, garden: 80, hall: 70 },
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
    ...resting,
  },
  movie: {
    lamps: { ...allOff, living: 10, stairs: 10 },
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
    ...resting,
  },
  game: {
    lamps: { ...allOff, living: 25 },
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
    ...resting,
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
    kidsBlind: true,
    studyBlind: true,
    ...resting,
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
    kidsBlind: true,
    studyBlind: true,
    ...resting,
  },
};

// Sayfa açılınca yalnız salon yanar; öbür lambaları ziyaretçi yakar
export const startHouse: House = {
  lamps: { ...allOff, living: 75 },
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
  ...resting,
  kidsBlind: false,
  studyBlind: false,
  leak: false,
  carOut: null,
  myCar: "sport",
};
