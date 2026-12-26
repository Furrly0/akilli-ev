import type { CarKey } from "../state";

export type Box = { left: number; top: number; width: number; height: number };

type Car = {
  empty: string; // arabanın yeri boş
  lights: string; // farları yanıyor
  leave: string; // çıkış klibi
  back: string; // dönüş klibi
  box: Box; // iki karenin fotoğraftaki yeri (yüzde)
  post: [x: number, y: number]; // şarj direğinin ışıklı tepesi (1344x756 ölçüsünde)
};

const files = (key: CarKey) => ({
  empty: `/gorseller/oda/carport-${key}-yok.avif`,
  lights: `/gorseller/oda/carport-${key}-far.avif`,
  leave: `/video/otopark/${key}-cik.mp4`,
  back: `/video/otopark/${key}-don.mp4`,
});

export const cars: Record<CarKey, Car> = {
  suv: { ...files("suv"), box: { left: 2, top: 42, width: 34, height: 46 }, post: [425.7, 392.3] },
  sport: { ...files("sport"), box: { left: 36, top: 44, width: 28, height: 44 }, post: [560.9, 392.3] },
  sedan: { ...files("sedan"), box: { left: 64, top: 44, width: 34, height: 44 }, post: [918.3, 392.3] },
};
