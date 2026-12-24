import Image from "next/image";
import type { ReactNode, Ref } from "react";

type State = { src: string; alt: string };
type Props = {
  first: State;
  second: State;
  showSecond: boolean;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode; // Fotoğrafın üstüne gelen süs (örn. sensör halkası)
};

// Aynı kadrajın iki hâli: ikinci fotoğraf birincinin tam üstünde durur, opaklığı değişerek belirir.
// Ekran okuyucu yalnız görünen fotoğrafın açıklamasını okur.
export function TwoStatePhoto({ first, second, showSecond, ref, children }: Props) {
  const size = { width: 1344, height: 756 };
  const opacity = showSecond ? "opacity-100" : "opacity-0";

  return (
    <div ref={ref} className="relative overflow-hidden rounded-card lg:rounded-frame">
      <Image {...size} src={first.src} alt={first.alt} aria-hidden={showSecond} className="w-full" />
      <Image
        {...size}
        src={second.src}
        alt={second.alt}
        aria-hidden={!showSecond}
        className={`absolute inset-0 size-full transition-opacity duration-800 ${opacity}`}
      />
      {children}
    </div>
  );
}
