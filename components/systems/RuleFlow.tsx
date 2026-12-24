import { ArrowDown, ArrowRight, DoorClosedLocked, Droplets, SolarPanel } from "lucide-react";
import type { SystemsTexts } from "./texts";

const icons = [DoorClosedLocked, Droplets, SolarPanel];

// "Olursa / O zaman" kuralları: solda koşul, sağda evin yaptığı iş
export function RuleFlow({ t }: { t: SystemsTexts["rules"] }) {
  return (
    <section className="container-site py-20 lg:py-32">
      <h2 className="text-[2.75rem] font-semibold leading-none tracking-tight md:text-7xl">{t.title}</h2>
      <p className="mt-5 max-w-xl text-lg text-muted">{t.text}</p>

      <ul className="mt-12 lg:mt-16">
        {t.items.map((rule, i) => {
          const Icon = icons[i];
          return (
            <li key={rule.if} className="grid gap-4 border-t-2 border-text py-8 lg:grid-cols-[5fr_1fr_6fr] lg:items-center lg:py-10">
              <div className="flex gap-4">
                <Icon aria-hidden="true" strokeWidth={1.5} className="size-10 shrink-0 text-primary" />
                <div>
                  <p className="text-muted">{t.if}</p>
                  <p className="text-xl font-semibold leading-snug lg:text-2xl">{rule.if}</p>
                </div>
              </div>
              <ArrowRight aria-hidden="true" className="mx-auto hidden size-10 text-primary lg:block" />
              <ArrowDown aria-hidden="true" className="ml-1 size-8 text-primary lg:hidden" />
              <div className="rounded-card bg-secondary p-6">
                <p>{t.then}</p>
                <p className="text-xl font-semibold leading-snug lg:text-2xl">{rule.then}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
