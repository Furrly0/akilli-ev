import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { type Hour, sceneId, showTime } from "@/components/day/hours";
import type { ClipTexts } from "@/components/day/SceneClip";
import { type Photo, ScenePhoto } from "@/components/day/ScenePhoto";
import type { Lang } from "@/lib/i18n";

// Günün ışığı: her vaktin zemini, ikinci yazı rengi ve ince çizgisi
const tones = {
  morning: { section: "bg-bg", soft: "text-muted", line: "border-secondary" },
  noon: { section: "bg-surface", soft: "text-muted", line: "border-secondary" },
  evening: { section: "bg-secondary", soft: "text-text", line: "border-primary/30" },
  night: { section: "dark-zone bg-dark text-on-dark", soft: "text-secondary", line: "border-primary" },
};

// Büyük saatin üç boyu: fotoğrafın yanında, fotoğrafın yerinde, tam genişlikte
const clockSizes = {
  besidePhoto: "text-[30vw] md:text-[11rem] lg:text-[min(12vw,9.5rem)]",
  split: "text-[33vw] lg:text-[clamp(12rem,19vw,16.5rem)]",
  wide: "text-[33vw] lg:text-[min(26vw,23rem)]",
};

// Geniş ekranda 12 kolon: fotoğrafla yazının arasında bir kolon boş kalır
const columns = {
  photoLeft: { photo: "lg:col-span-7", words: "lg:col-span-4 lg:col-start-9" },
  photoRight: { photo: "lg:order-last lg:col-span-7 lg:col-start-6", words: "lg:col-span-4" },
  wide: { photo: "lg:col-span-12", words: "lg:col-span-7" },
};

// Durum kartları fotoğrafın alt kenarına biner; fotoğraf yoksa büyük saatin altında durur
const cardsBase = "relative grid max-w-md grid-cols-2 gap-3 text-text";
const cardsOnPhoto = "mx-4 -mt-5 sm:ml-auto lg:-mt-7 lg:mr-8";
const cardsUnderClock = "mt-10";

type Props = {
  lang: Lang;
  hour: Hour;
  tone: keyof typeof tones;
  layout: "photoLeft" | "photoRight" | "wide";
  title: string;
  text: string;
  photo?: Photo;
  media?: ReactNode; // Düz fotoğraf yerine değişen fotoğraf. İkisi de yoksa yerini büyük saat doldurur
  clipTexts: ClipTexts;
  jobsTitle: string;
  jobs?: { icon: LucideIcon; text: string }[];
  note?: string; // İş listesi yerine tek satır
  children?: ReactNode; // Durum kartları
};

// Her sahnede aynı olan bilgiler
export type SharedProps = Pick<Props, "lang" | "clipTexts" | "jobsTitle">;

export function Scene(props: Props) {
  const { lang, hour, tone, layout, title, text, photo, media, clipTexts, jobsTitle, jobs, note, children } = props;
  const { section, soft, line } = tones[tone];
  const wide = layout === "wide";
  const picture = media ?? (photo && <ScenePhoto photo={photo} clipTexts={clipTexts} />);
  const clockSize = picture ? "besidePhoto" : wide ? "wide" : "split";

  const clock = (
    <p className={`-ml-[0.04em] font-heading font-semibold leading-[0.85] tracking-tighter ${clockSizes[clockSize]}`}>
      <time dateTime={hour}>{showTime(hour, lang)}</time>
    </p>
  );

  const words = (
    <div>
      {picture && <div className="mb-8">{clock}</div>}
      <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">{title}</h2>
      <p className={`mt-5 max-w-lg text-lg ${soft}`}>{text}</p>
    </div>
  );

  const jobList = jobs ? (
    <div>
      <h3 className="text-lg font-semibold">{jobsTitle}</h3>
      <ul className="mt-3">
        {jobs.map(({ icon: Icon, text: job }) => (
          <li key={job} className={`flex items-center gap-4 border-t py-3.5 ${line}`}>
            <Icon aria-hidden="true" className="size-6 shrink-0" />
            {job}
          </li>
        ))}
      </ul>
    </div>
  ) : (
    <p className={`border-t pt-5 text-lg font-semibold ${line}`}>{note}</p>
  );

  return (
    <li id={sceneId(hour)} className={`scroll-mt-31 lg:scroll-mt-18 ${section}`}>
      {/* Geniş ekranda her sahne en az bir ekran boyu: menü ve gün çizgisi (9rem) düşülür */}
      <div className="container-site grid content-center items-center gap-x-6 gap-y-12 py-20 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-12 lg:py-24">
        {/* Fotoğraf ya da büyük saat, altında durum kartları */}
        <div className={columns[layout].photo}>
          {picture ?? clock}
          {children && (
            <div className={`${cardsBase} ${picture ? cardsOnPhoto : cardsUnderClock}`}>{children}</div>
          )}
        </div>

        {wide ? (
          <>
            <div className={columns.wide.words}>{words}</div>
            <div className="lg:col-span-4 lg:col-start-9">{jobList}</div>
          </>
        ) : (
          <div className={`grid gap-10 ${columns[layout].words}`}>
            {words}
            {jobList}
          </div>
        )}
      </div>
    </li>
  );
}
