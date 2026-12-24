import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import { type Hour, sceneId, showTime } from "@/components/day/hours";
import { getDictionary, type Lang } from "@/lib/i18n";
import { pageHref } from "@/lib/pages";

// Üç durak: metinleri content dosyasında, ölçüleri burada. Her fotoğrafın boyu farklı.
const stops = [
  { key: "morning", hour: "07:00", image: "gun-0700", place: "lg:col-span-7", shape: "aspect-3/2 object-[80%_50%]" },
  { key: "evening", hour: "18:30", image: "gun-1830", place: "lg:col-span-8", shape: "aspect-4/3 md:aspect-video" },
  { key: "night", hour: "23:30", image: "gun-2330", place: "lg:col-span-4", shape: "aspect-3/2 object-[60%_50%] lg:aspect-3/4" },
] as const satisfies readonly { key: string; hour: Hour; image: string; place: string; shape: string }[];

// Ana sayfadan "Bir Gün" sayfasına geçiş
export function DayTeaser({ lang }: { lang: Lang }) {
  const { dayTeaser } = getDictionary(lang).home;
  const dayPage = pageHref(lang, "day");

  return (
    <section className="container-site grid gap-x-6 gap-y-14 py-20 lg:grid-cols-12 lg:items-end lg:gap-y-20 lg:py-28">
      {/* Geniş ekranda başlık fotoğrafın üst kenarına, metin alt kenarına hizalanır */}
      <div className="flex flex-col items-start justify-between gap-6 lg:col-span-5 lg:h-full">
        <h2 className="text-5xl font-semibold tracking-tight md:text-7xl">{dayTeaser.title}</h2>
        <div>
          <p className="mb-6 max-w-sm text-lg text-muted">{dayTeaser.text}</p>
          <ButtonLink href={dayPage} variant="secondary">
            {dayTeaser.link}
          </ButtonLink>
        </div>
      </div>

      {stops.map(({ key, hour, image, place, shape }) => (
        <article key={key} className={`group relative ${place}`}>
          <div className="overflow-hidden rounded-card">
            <Image
              src={`/gorseller/${image}.webp`}
              alt={dayTeaser[key].imageAlt}
              width={1344}
              height={756}
              className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] ${shape}`}
            />
          </div>
          <h3 className="mt-5">
            {/* after: bağlantıyı bütün karta yayar, fotoğrafa da tıklanır */}
            <Link
              href={`${dayPage}#${sceneId(hour)}`}
              className="block rounded-card after:absolute after:inset-0"
            >
              <span className="block text-6xl font-semibold tracking-tight md:text-7xl">{showTime(hour, lang)}</span>
              <span className="mt-2 block font-body text-lg group-hover:underline">{dayTeaser[key].text}</span>
            </Link>
          </h3>
        </article>
      ))}
    </section>
  );
}
