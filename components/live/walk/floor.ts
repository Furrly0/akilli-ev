import type { LampKey, RoomKey } from "../state";
import type { Stop } from "./types";

// Yer: durakların yanında, yolun köşeleri de var (karakter köşelerde durmaz, yalnız geçer)
export type Place = Stop | "kitchenCorner" | "hall" | "livingRight";
export type Point = { x: number; y: number };

// Karakterin ayağının yere değdiği noktalar (1074x756'lık ev fotoğrafında)
export const places: Record<Place, Point> = {
  entrance: { x: 884, y: 545 },
  kitchenCorner: { x: 862, y: 570 },
  kitchen: { x: 800, y: 572 },
  panel: { x: 738, y: 540 },
  hall: { x: 700, y: 538 },
  stairs: { x: 612, y: 521 },
  livingRight: { x: 530, y: 511 },
  tv: { x: 545, y: 484 },
  living: { x: 430, y: 506 },
  sofa: { x: 385, y: 490 },
};

export const stops: Stop[] = ["entrance", "kitchen", "panel", "stairs", "tv", "living", "sofa"];

// Gösteri burada başlar: sağ kolonun arkası, karakter görünmez
export const outside: Point = { x: 925, y: 552 };

// Hangi yerden hangisine düz yürünür; eşyaların içinden geçen yol yoktur
const links: Record<Place, Place[]> = {
  entrance: ["kitchenCorner"],
  kitchenCorner: ["entrance", "kitchen"],
  kitchen: ["kitchenCorner", "panel", "hall"],
  panel: ["kitchen", "hall"],
  hall: ["kitchen", "panel", "stairs"],
  stairs: ["hall", "livingRight"],
  livingRight: ["stairs", "tv", "living"],
  tv: ["livingRight"],
  living: ["livingRight", "sofa"],
  sofa: ["living"],
};

export const stopRoom: Record<Stop, RoomKey> = {
  entrance: "kitchen",
  panel: "kitchen",
  kitchen: "kitchen",
  stairs: "living",
  tv: "living",
  living: "living",
  sofa: "living",
};

// Bu duraklarda karakter duvara döner: -1 sola, 1 sağa
export const stopFacing: Partial<Record<Stop, 1 | -1>> = { panel: -1, tv: 1 };

// Uzaktaki (yukarıdaki) karakter küçük görünür; 265 ufuk çizgisidir
export const heightAt = (y: number) => 0.395 * (y - 265);

// İki nokta arası zemindeki yol. Eğimden dolayı dikey yol kısa görünür, bu yüzden uzatılır.
export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, (b.y - a.y) / 0.6);

// Bütün yolları dener, en kısasını döndürür. from: ilk adımın atılabileceği yerler.
export function findPath(here: Point, from: Place[], to: Place, passed: Place[] = []): Place[] | null {
  let best: Place[] | null = null;
  let bestLength = Infinity;
  for (const next of from) {
    if (passed.includes(next)) continue;
    const rest = next === to ? [] : findPath(places[next], links[next], to, [...passed, next]);
    if (!rest) continue;
    const path = [next, ...rest];
    const length = pathLength(here, path);
    if (length < bestLength) [best, bestLength] = [path, length];
  }
  return best;
}

const pathLength = (here: Point, path: Place[]) =>
  path.reduce((sum, place, i) => sum + distance(i ? places[path[i - 1]] : here, places[place]), 0);

// Karakterin geçtiği ışık bölgesi ve orada yanması gereken lambalar
export type Zone = "kitchen" | "stairs" | "living";
export const zoneLamps: Record<Zone, LampKey[]> = {
  kitchen: ["kitchen"],
  stairs: ["stairs", "living"],
  living: ["living"],
};
export const zoneAt = (x: number): Zone => (x > 640 ? "kitchen" : x > 575 ? "stairs" : "living");

// Tıklanan noktaya en yakın durak
export const nearestStop = (point: Point, among = stops) =>
  among.reduce((best, stop) => (distance(point, places[stop]) < distance(point, places[best]) ? stop : best));

// Ok tuşunun gösterdiği yöndeki en yakın durak; o yönde durak yoksa null
export function stopToward(from: Stop, dx: number, dy: number): Stop | null {
  const { x, y } = places[from];
  const ahead = stops.filter((stop) => (places[stop].x - x) * dx + (places[stop].y - y) * dy > 0);
  return ahead.length ? nearestStop(places[from], ahead) : null;
}

const polygon = (corners: number[][]) =>
  `polygon(${corners.map(([x, y]) => `${(x / 1074) * 100}% ${(y / 756) * 100}%`).join(",")})`;

// Alt katın açıklığı: karakter bunun dışında görünmez, sağ kolonun arkasından çıkar
export const openingClip = polygon([
  [220, 349], [560, 375], [752, 391], [897, 399], [889, 628], [590, 571], [222, 503],
]);
// Dokunulabilen zemin
export const floorClip = polygon([
  [222, 470], [893, 500], [889, 628], [590, 571], [222, 503],
]);
