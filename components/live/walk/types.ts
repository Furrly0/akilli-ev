import type { RoomKey } from "../state";

// Karakterin evde durabildiği yerler
export type Stop = "entrance" | "panel" | "kitchen" | "stairs" | "tv" | "living" | "sofa";

// Telefon cebinde, cebinden çıkarken ya da elinde
export type Phone = "pocket" | "taking" | "hand";

// Gezme modunun durumu: yürüyüş, telefon paneli ve durak düğmeleri buradan okur
export type Walk = {
  at: Stop; // son vardığı durak
  going: Stop | null; // yürüdüğü durak, null: duruyor
  room: RoomKey; // içinde bulunduğu oda, varınca değişir
  phone: Phone;
  lightsFollow: boolean; // ışıklar onu izlesin mi
  goTo: (stop: Stop, now?: boolean) => void; // now: yürümeden hemen var
  skip: () => void; // giriş gösterisini geç: telefon elinde, panelin yanında
  setLightsFollow: (on: boolean) => void;
};
