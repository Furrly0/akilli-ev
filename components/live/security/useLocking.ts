import { useEffect, useState } from "react";

// Kapı kilitlenince 900 ms boyunca true döner: "Kilitleniyor" ara durumu.
// Fotoğraf ve tablet aynı kilide baktığı için ikisi de aynı anda gösterir.
export function useLocking(locked: boolean) {
  const [settled, setSettled] = useState(locked);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(locked), locked ? 900 : 0);
    return () => clearTimeout(timer);
  }, [locked]);

  return locked && !settled;
}
