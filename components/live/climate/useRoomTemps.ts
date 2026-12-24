import { useEffect, useState } from "react";

export const roomKeys = ["bedroom", "living", "kitchen"] as const;
export type RoomKey = (typeof roomKeys)[number];
export type Temps = Record<RoomKey, number>;

const outside = 14; // pencere açıkken salon bu dereceye doğru soğur

// Başka sisteme geçilince İklim ekrandan kalkar; dönünce dereceler buradan sürer
let lastTemps: Temps = { bedroom: 19.8, living: 20.4, kitchen: 20.1 };

// Odanın gitmekte olduğu derece: pencere açıkken salonda ısıtma durur
export function roomGoal(room: RoomKey, heat: number, windowOpen: boolean) {
  return room === "living" && windowOpen ? outside : heat;
}

// Dereceyi hedefe 0,1 yaklaştırır; yuvarlama 20.400000001 gibi sayıları önler
function stepTo(now: number, goal: number) {
  return Math.round((now + Math.sign(goal - now) * 0.1) * 10) / 10;
}

// Ölçülen dereceler: 0,3 saniyede bir hedefe 0,1° yaklaşır
export function useRoomTemps(heat: number, windowOpen: boolean) {
  const [temps, setTemps] = useState(lastTemps);

  useEffect(() => {
    lastTemps = temps;
    if (roomKeys.every((room) => temps[room] === roomGoal(room, heat, windowOpen))) return;
    const timer = setTimeout(() => {
      setTemps({
        bedroom: stepTo(temps.bedroom, roomGoal("bedroom", heat, windowOpen)),
        living: stepTo(temps.living, roomGoal("living", heat, windowOpen)),
        kitchen: stepTo(temps.kitchen, roomGoal("kitchen", heat, windowOpen)),
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [temps, heat, windowOpen]);

  return temps;
}
