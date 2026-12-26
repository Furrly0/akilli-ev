import type { CarKey } from "../state";

type Point = [x: number, y: number];

type Car = {
  empty: string; // arabanın yeri boşken çekilmiş kare
  lights: string; // farları yanan kare
  leave: string; // çıkış klibi
  back: string; // dönüş klibi
  // Aşağıdakiler fotoğrafın 1344x756 ölçüsündedir; gerçek kareler gelene kadar ışığı ve gölgeyi çizer
  body: { x: number; y: number; rx: number; ry: number }; // arabanın kapladığı yer
  lamps: { shape: string; center: Point }[]; // iki far: camının biçimi ve ortası
  post: Point; // şarj direğinin ışıklı tepesi
};

// Gerçek kareler ve klipler klasöre konunca true yapılır; false iken hiçbir dosya istenmez
export const ready = false;

const files = (key: CarKey) => ({
  empty: `/gorseller/oda/carport-${key}-yok.avif`,
  lights: `/gorseller/oda/carport-${key}-far.avif`,
  leave: `/video/otopark/${key}-cik.mp4`,
  back: `/video/otopark/${key}-don.mp4`,
});

export const cars: Record<CarKey, Car> = {
  suv: {
    ...files("suv"),
    body: { x: 245, y: 452, rx: 190, ry: 118 },
    lamps: [
      { shape: "M108.5 441.3 131.6 444.1 131 452.3 107.9 449.2Z", center: [120, 447] },
      { shape: "M224.9 446 283.4 440.3 278.6 448.2 228 452.3Z", center: [254, 447] },
    ],
    post: [425.7, 392.3],
  },
  sport: {
    ...files("sport"),
    body: { x: 672, y: 466, rx: 130, ry: 104 },
    lamps: [
      { shape: "M585.6 458.3Q600 458 609.9 462L623.5 471 587.2 467.9Z", center: [603, 465] },
      { shape: "M758.8 458.3Q745 458 734.9 462L721.7 472 758.8 467.2Z", center: [741, 465] },
    ],
    post: [560.9, 392.3],
  },
  sedan: {
    ...files("sedan"),
    body: { x: 1098, y: 460, rx: 185, ry: 112 },
    lamps: [
      { shape: "M1061.9 455.1 1087.5 459.3 1119.4 469 1072 464.5Z", center: [1090, 462] },
      { shape: "M1228.7 456.2 1207.9 465.2 1207.9 469.3 1228.7 464.5Z", center: [1218, 464] },
    ],
    post: [918.3, 392.3],
  },
};
