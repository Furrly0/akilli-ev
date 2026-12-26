// Videoların ortak kuralları: ne zaman iner, ne zaman inmez.

// Hareket azaltma, veri tasarrufu ya da çok alçak ekran varsa video indirilmez, fotoğraf kalır.
// Aynı ölçü HouseTour.module.css dosyasında da var.
export function clipsAllowed() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const roomy = window.matchMedia("(prefers-reduced-motion: no-preference) and (height >= 34rem)").matches;
  return roomy && !connection?.saveData;
}

// Verilen işi sayfa yüklenip tarayıcı boşa çıkınca yapar; geri dönen işlev beklemeyi iptal eder
export function afterLoad(run: () => void) {
  let timer = 0;
  const wait = () => {
    timer = window.setTimeout(run, 300);
  };
  if (document.readyState === "complete") wait();
  else window.addEventListener("load", wait, { once: true });
  return () => {
    window.removeEventListener("load", wait);
    window.clearTimeout(timer);
  };
}
