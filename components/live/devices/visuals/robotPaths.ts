import { motionValue } from "motion/react";

export type RobotKey = "vacuum" | "mower";
type Point = [x: number, y: number];

// Zemine eğik bakıyoruz: yerdeki daire, yüksekliği eninin 0,36'sı olan bir elips görünür
export const floorTilt = 0.36;

// Yolu animasyonun anlayacağı dizilere çevirir. fullY: robotun tam boyda göründüğü yer.
// horizon: fotoğrafın ufuk çizgisi, ona yaklaşan robot küçülür.
export function makeRoute(points: Point[], fullY: number, seconds: number, horizon = 265) {
  // Zemindeki gerçek uzunluk: ekrandaki dikey yol, eğimden dolayı kısa görünür
  const lengths = points.map(([x, y], i) =>
    i === 0 ? 0 : Math.hypot(x - points[i - 1][0], (y - points[i - 1][1]) / floorTilt),
  );
  const total = lengths.reduce((sum, length) => sum + length, 0);
  return {
    seconds,
    x: points.map(([x]) => x),
    y: points.map(([, y]) => y),
    scale: points.map(([, y]) => (y - horizon) / (fullY - horizon)),
    // Her köşenin turdaki yeri (0-1): robot bütün yolda aynı hızla gider
    times: lengths.map((_, i) => lengths.slice(0, i + 1).reduce((sum, length) => sum + length, 0) / total),
    // İz, yere yatırılmış bir çizgidir; bu yüzden y eğime bölünür, çizerken geri ezilir
    trail: `M${points.map(([x, y]) => `${x} ${y / floorTilt}`).join("L")}`,
  };
}

export type Route = ReturnType<typeof makeRoute>;

// Robotun yere değdiği noktalar (1074x756). Yuvada başlar, yuvada biter;
// sehpanın, merdivenin ve adanın hep önünden geçer.
export const routes = {
  vacuum: makeRoute(
    [
      [707, 503], [692, 540], [790, 575], [858, 596], [770, 582], [630, 552], [520, 530], [390, 508],
      [312, 494], [380, 491], [490, 502], [536, 480], [534, 507], [612, 530], [707, 503],
    ],
    525,
    28,
  ),
  mower: makeRoute(
    [
      [210, 517], [262, 542], [356, 570], [292, 594], [240, 558], [168, 547], [72, 540], [60, 516],
      [130, 520], [210, 517],
    ],
    559,
    30,
  ),
};

// Animasyonun canlı değerleri: fotoğraf da tablet de buradan okur, sayfa yeniden çizilmez
const makeTour = () => ({
  progress: motionValue(0), // robot turun neresinde (0-1)
  cleaned: motionValue(0), // izin ulaştığı yer: robot geri dönerken kısalmaz
  trailOpacity: motionValue(0),
});
export const tours = { vacuum: makeTour(), mower: makeTour() };
