import { ButtonLink } from "@/components/Button";
import { makeList, systemKeys, type Choices } from "./rules";
import { choicesToSearch } from "./share";
import type { FinderTexts } from "./texts";

type Props = { t: FinderTexts; choices: Choices; contactHref: string };

// Kâğıt liste: üstte cihazlar, kesik çizginin altında gönderilecek koçan
export function DeviceList({ t, choices, contactHref }: Props) {
  const list = makeList(choices);
  const total = list.reduce((sum, item) => sum + item.count, 0);
  const summary = t.summary.replace("{kinds}", String(list.length)).replace("{total}", String(total));
  const isEmpty = list.length === 0;

  return (
    <div className="overflow-hidden rounded-card bg-surface">
      <div className="p-6 md:p-9">
        <h3 className="text-3xl font-semibold tracking-tight md:text-4xl">{t.listTitle}</h3>
        <p className="mt-2 text-lg text-muted">
          {t.roomCounts[choices.rooms - 1]} · {t.homes[choices.home]}
        </p>

        {systemKeys
          .filter((system) => choices.systems.includes(system))
          .map((system) => (
            <section key={system} className="mt-8">
              <h4 className="border-b-2 border-text pb-2 font-heading text-xl font-semibold">{t.systems[system]}</h4>
              <ul>
                {list
                  .filter((item) => item.system === system)
                  .map((item) => (
                    // starting: satır listeye girerken yumuşakça belirir
                    <li
                      key={item.device}
                      className="grid grid-cols-[5.5rem_1fr] items-baseline border-b border-secondary py-3 transition-opacity duration-500 last:border-b-0 starting:opacity-0 xl:grid-cols-[5.5rem_13rem_1fr]"
                    >
                      <p className="row-span-2 xl:row-span-1">
                        <span className="font-heading text-3xl font-semibold leading-none tabular-nums">{item.count}</span>{" "}
                        <span className="text-muted">{item.set ? t.set : t.piece}</span>
                      </p>
                      <p className="text-lg font-semibold leading-snug">{t.devices[item.device].name}</p>
                      <p className="text-muted">{t.devices[item.device].reason}</p>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
      </div>

      {/* Koçan: kesik çizgi ve iki yanındaki yarım daireler */}
      <div className="relative border-t-2 border-dashed border-muted p-6 before:absolute before:-left-3 before:-top-[13px] before:size-6 before:rounded-full before:bg-bg after:absolute after:-right-3 after:-top-[13px] after:size-6 after:rounded-full after:bg-bg md:p-9">
        {/* Seçim değişince ekran okuyucu yalnız bu kısa özeti okur */}
        <p aria-live="polite" className="font-heading text-xl font-semibold md:text-2xl">
          {isEmpty ? t.empty : summary}
        </p>
        {!isEmpty && (
          <>
            <p className="mb-6 mt-2 max-w-lg text-muted">{t.note}</p>
            <ButtonLink href={`${contactHref}${choicesToSearch(choices)}#form`}>{t.send}</ButtonLink>
          </>
        )}
      </div>
    </div>
  );
}
