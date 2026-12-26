import { PhotoLayers } from "./PhotoLayers";
import { rooms } from "./rooms";
import type { StopKey } from "./types";

// Gezintideki oda: fotoğrafı ve üstündeki hareketli çizimler
export function RoomPhoto({ stop, alt }: { stop: StopKey; alt: string }) {
  const { dark, lit, lamp, layers, Visual } = rooms[stop];
  return (
    <>
      <PhotoLayers dark={dark} lit={lit} lamp={lamp} layers={layers} alt={alt} />
      <Visual />
    </>
  );
}
