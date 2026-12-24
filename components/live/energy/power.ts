import type { House } from "../state";

// Evin elektrik hesabı (kW). Değerler gösterim içindir.
// Kural hep aynı: güneş + batarya + şebeke = ev + araba
const sunPeak = 5; // güneşin öğlen ürettiği en çok güç
const houseLimit = 5; // evin aynı anda çekebileceği en çok güç
const batteryMax = 2; // bataryanın verebildiği en çok güç
const carFull = 3.6;

export type Power = {
  sun: number;
  home: number;
  car: number;
  battery: number; // artı: eve veriyor, eksi: doluyor
  grid: number;
  slowed: boolean; // fırın çalıştığı için araba yavaş mı doluyor
};

const round = (value: number) => Math.round(value * 10) / 10;

export function getPower({ hour, cloud, grid, car, oven, lamps }: House): Power {
  // Güneş 7'de doğar, 20'de batar; bulut üretimi üçte birin altına indirir
  const height = hour > 7 && hour < 20 ? Math.sin((Math.PI * (hour - 7)) / 13) : 0;
  const sun = round(sunPeak * height * (cloud ? 0.3 : 1));

  // Buzdolabı ve internet hep çalışır; fırın ile araba şebeke ister
  const lampTotal = Object.values(lamps).reduce((sum, level) => sum + level, 0);
  const home = round(0.4 + lampTotal * 0.0007 + (oven && grid ? 2.4 : 0));

  // Araba evden kalan payı alır; böylece ev sınırı aşılmaz
  const carPower = car && grid ? round(Math.min(carFull, houseLimit - home)) : 0;

  // Güneşin fazlası bataryaya gider; eksik önce bataryadan, sonra şebekeden gelir
  const missing = round(home + carPower - sun);
  const battery = Math.min(missing, batteryMax);

  return {
    sun,
    home,
    car: carPower,
    battery,
    grid: round(missing - battery),
    slowed: carPower > 0 && carPower < carFull,
  };
}

// Gündüz fotoğrafının görünürlüğü: 9 ile 16 arası tam gündüz, 20'de tam akşam
export function getDaylight(hour: number) {
  return Math.max(0, Math.min(1, (hour - 6) / 3, (20 - hour) / 4));
}
