import { useEffect, useRef } from "react";

// Açılan küçük kartların ortak davranışı: odak karta girer, Esc kapatır,
// kart kapanınca odak onu açan düğmeye döner.
export function usePopup(onClose: () => void) {
  const firstButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    firstButton.current?.focus();
    return () => opener?.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return firstButton;
}
