import type { House, LampKey } from "../state";
import type { Layer, StopKey } from "./types";

// Odaların fotoğrafları. İç kamera da buradan okur, böylece kamera ile gezinti aynı evi gösterir.
export const photos = (key: StopKey) => ({ dark: `/gorseller/oda/${key}-kapali.avif`, lit: `/gorseller/oda/${key}-acik.avif` });

// Salonun perdesi: ışıksız kumaşın üstünde ışıklı kumaş durur, ikisi birlikte kapanır
const curtainBox = { left: 6.7, top: 7.94, width: 45.83, height: 80.69 };
const closed = (house: House) => house.curtain / 100;
export const livingCurtain: Layer[] = [
  { src: "/gorseller/oda/living-perde-kapali.avif", box: curtainBox, opacity: () => 1, closed },
  { src: "/gorseller/oda/living-perde-acik.avif", box: curtainBox, opacity: (house) => house.lamps.living / 100, closed },
];

// Rengi değişen lambalar: ayarında renk sürgüsü çıkar, fotoğrafı da ona uyar
export const coloredLamps: LampKey[] = ["living", "kitchen"];
