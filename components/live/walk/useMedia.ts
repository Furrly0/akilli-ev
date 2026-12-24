"use client";

import { useCallback, useSyncExternalStore } from "react";

// Ekran bu koşula uyuyor mu; pencere büyüyüp küçülünce kendisi güncellenir
export function useMedia(query: string) {
  const watch = useCallback(
    (update: () => void) => {
      const media = matchMedia(query);
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    },
    [query],
  );
  return useSyncExternalStore(watch, () => matchMedia(query).matches, () => false);
}
