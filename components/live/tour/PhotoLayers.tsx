import Image from "next/image";
import { useHouse } from "../HouseProvider";
import type { LampKey } from "../state";
import { coloredLamps } from "./photos";
import type { Layer } from "./types";

// Perdenin iki kanadı, kendi kutusunun yüzdesi olarak: toplu durdukları yer ve buluştukları yer
const wing = { left: 25, right: 92.5, meet: 68 };
// Kumaşın kutudaki şekli: kanat kenarının gölgesi tavana ve koltuğa taşmaz
const cloth = "polygon(4.5% 2.5%, 99% 29.2%, 99% 63.4%, 75.5% 66.6%, 56% 70.5%, 49.8% 74.6%, 49.5% 87.2%, 3.2% 98.7%)";
// Kanadın kıvrılan kenarı: kumaşta koyulaşır, camın üstüne hafif gölge düşer
const shade = (side: "right" | "left") =>
  `linear-gradient(to ${side}, transparent, color-mix(in srgb, var(--dark) 10%, transparent) 35%, transparent 55%, color-mix(in srgb, var(--dark) 45%, transparent) 78%, color-mix(in srgb, var(--dark) 20%, transparent) 80%, transparent)`;

type Props = { dark?: string; lit: string; lamp?: LampKey; layers: Layer[]; alt: string };

// Bir odanın fotoğrafı: altta ışıklar kapalı, üstte açık; üstteki lamba kadar görünür.
// Perde gibi katmanlar onun üstüne biner. Gezinti de iç kamera da bunu kullanır.
export function PhotoLayers({ dark, lit, lamp, layers, alt }: Props) {
  const { house } = useHouse();
  // Işık soğudukça sarısı azalır (evin büyük fotoğrafındaki gibi)
  const filter = lamp && coloredLamps.includes(lamp) ? `saturate(${100 - house.cool * 0.7}%)` : undefined;

  return (
    <>
      {dark && <Image src={dark} alt="" fill loading="eager" className="object-cover" />}
      <Image
        src={lit}
        alt={alt}
        fill
        loading="eager"
        className="object-cover transition-opacity duration-600"
        style={{ opacity: lamp ? house.lamps[lamp] / 100 : 1, filter }}
      />

      {layers.map(({ src, box, opacity, closed }, index) => {
        const amount = closed(house);
        const left = wing.left + (wing.meet - wing.left) * amount; // sol kanadın kenarı
        const right = wing.right - (wing.right - wing.meet) * amount; // sağ kanadın kenarı
        return (
          <div
            key={src}
            aria-hidden="true"
            className="absolute"
            style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%`, visibility: amount > 0 ? "visible" : "hidden" }}
          >
            <div className="absolute inset-0 transition-opacity duration-600" style={{ opacity: opacity(house), filter }}>
              {[`inset(0 ${100 - left}% 0 0)`, `inset(0 0 0 ${right}%)`].map((clipPath, side) => (
                <Image
                  key={side}
                  src={src}
                  alt=""
                  fill
                  loading="eager"
                  className="transition-[clip-path] duration-75 ease-linear"
                  style={{ clipPath }}
                />
              ))}
            </div>
            {/* Gölge yalnız perde yürürken ya da yarım dururken görünür, en üstteki katmanda bir kez */}
            {index === layers.length - 1 && (
              <div className="absolute inset-0 transition-opacity duration-300" style={{ clipPath: cloth, opacity: amount < 1 ? 1 : 0 }}>
                <div className="absolute inset-0 transition-transform duration-75 ease-linear" style={{ transform: `translateX(${left}%)` }}>
                  <div className="absolute inset-y-0 -left-[5.5%] w-[7%]" style={{ background: shade("right") }} />
                </div>
                <div className="absolute inset-0 transition-transform duration-75 ease-linear" style={{ transform: `translateX(${right}%)` }}>
                  <div className="absolute inset-y-0 -left-[1.5%] w-[7%]" style={{ background: shade("left") }} />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
