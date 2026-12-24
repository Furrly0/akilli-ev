import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// off: ışık kapalı, bekliyor. fading: ışık sönüyor. dark: karanlık. sensed: sensör gördü. lit: ışık yandı
export type Step = "off" | "fading" | "dark" | "sensed" | "lit";

// Bir adım bitince hangisine, kaç milisaniye sonra geçilir?
export type Plan = Partial<Record<Step, { next: Step; after: number }>>;

// Fotoğrafın yarısı ekrana girince ışığı plana göre bir kez yakar.
// JavaScript yoksa ya da hareket azaltma açıksa ışık baştan yanıktır.
export function useLightOnView(plan: Plan) {
  const photo = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>("lit");
  const [started, setStarted] = useState(false);
  const reduceMotion = useReducedMotion();

  // Fotoğraf görünene kadar ışık kapalı bekler, görününce akış başlar
  useEffect(() => {
    if (reduceMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const seen = entry.intersectionRatio >= 0.5;
        setStep(seen ? "dark" : "off");
        if (seen) {
          setStarted(true);
          observer.disconnect(); // Yalnız bir kez
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(photo.current!);
    return () => observer.disconnect();
  }, [reduceMotion]);

  // Sıradaki adıma geç. Adım değişirse ya da sayfadan çıkılırsa eski zamanlayıcı silinir
  useEffect(() => {
    const current = plan[step];
    if (!current) return;
    const timer = setTimeout(() => setStep(current.next), current.after);
    return () => clearTimeout(timer);
  }, [plan, step]);

  // Baştan oynat. Hareket azaltma açıksa yalnız iki hâl arasında geçer
  function replay() {
    setStarted(true);
    if (reduceMotion) setStep(step === "lit" ? "off" : "lit");
    else setStep("fading");
  }

  return { photo, step, started, replay };
}
