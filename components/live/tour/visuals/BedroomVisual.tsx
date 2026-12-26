"use client";

import { useHouse } from "../../HouseProvider";
import { Heat } from "./Heat";

// Gece ışığının rengi: ambere biraz kırmızı katılır, göz almaz
const warm = "color-mix(in srgb, var(--accent) 75%, var(--error))";
const litPhoto = "/gorseller/oda/bedroom-acik.avif";

// Başucu ışığının sınırı: iki abajurun çevresi; sağdaki duvarın önüne geçmez
const lampMask =
  "radial-gradient(ellipse 10.5% 19% at 58.9% 57.5%, black 0%, rgb(0 0 0 / 0.6) 40%, transparent 100%), " +
  "radial-gradient(ellipse 13% 23% at 78.9% 58.5%, black 0%, rgb(0 0 0 / 0.65) 40%, transparent 100%), " +
  "linear-gradient(90deg, black 81%, transparent 81.3%)";

// Yatağın altından görünen zemin: soldaki parça ve sağdaki parça, aralarında koltuk durur
const floor =
  "M692 560L712 557H724V538L784 547L774 577L740 578L692 584Z " +
  "M923 567L949 572V597H963V571L1027 533L1090 560V690H919L907 642Z";

// Başucu lambaları: odanın aydınlık fotoğrafı, yalnız abajurların çevresinde görünür
function BedsideLight({ level, dim }: { level: number; dim: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out"
      style={{ opacity: level / 100, maskImage: lampMask, maskComposite: "add, intersect" }}
    >
      <div className="absolute inset-0" style={{ background: `url(${litPhoto}) 0 0 / 100% 100%` }} />
      {/* Duvara ve yatağa düşen sıcak renk */}
      <div
        className="absolute inset-0"
        style={{
          opacity: 0.3 * dim,
          background:
            "radial-gradient(ellipse 7% 13% at 58.9% 56%, var(--accent), transparent), " +
            "radial-gradient(ellipse 8% 15% at 78.9% 57%, var(--accent), transparent)",
        }}
      />
    </div>
  );
}

// Gece yolu: yatağın altından zemine yayılan kısık amber ışık
function NightPath({ on, dim }: { on: boolean; dim: number }) {
  return (
    <g clipPath="url(#tour-floor)" className="transition-opacity duration-1000 ease-out" style={{ opacity: on ? 1 : 0 }}>
      <defs>
        <clipPath id="tour-floor">
          <path d={floor} />
        </clipPath>
        <radialGradient id="tour-path-fade">
          <stop offset="0" stopColor="white" />
          <stop offset="0.5" stopColor="white" stopOpacity="0.5" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tour-path-color">
          <stop offset="0" stopColor={warm} />
          <stop offset="0.5" stopColor={warm} stopOpacity="0.4" />
          <stop offset="1" stopColor={warm} stopOpacity="0" />
        </radialGradient>
        <mask id="tour-path-mask" maskUnits="userSpaceOnUse" x="640" y="500" width="460" height="220">
          <ellipse cx="750" cy="548" rx="85" ry="50" fill="url(#tour-path-fade)" />
          <ellipse cx="968" cy="572" rx="135" ry="100" fill="url(#tour-path-fade)" />
        </mask>
      </defs>
      {/* Parkenin dokusu aydınlık fotoğraftan gelir, amber onun üstüne biner */}
      <image href={litPhoto} width="1344" height="756" preserveAspectRatio="none" mask="url(#tour-path-mask)" opacity="0.8" />
      <g opacity={0.5 * dim}>
        <ellipse cx="750" cy="546" rx="75" ry="32" fill="url(#tour-path-color)" />
        <ellipse cx="968" cy="568" rx="105" ry="62" fill="url(#tour-path-color)" />
      </g>
    </g>
  );
}

export function BedroomVisual() {
  const { house } = useHouse();
  const dim = 1 - house.lamps.bedroom * 0.007; // tavan ışığı yanarken küçük ışıklar az seçilir

  return (
    <>
      <BedsideLight level={house.lamps.bedside} dim={dim} />
      <svg viewBox="0 0 1344 756" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <NightPath on={house.nightPath} dim={dim} />
        {/* Kapının yanındaki dikey petek */}
        <Heat x={317} y={233} width={82} height={334} on={house.heat > 17} level={(house.heat - 17) / 9} />
      </svg>
    </>
  );
}
