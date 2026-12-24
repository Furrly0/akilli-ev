"use client";

import { Play } from "lucide-react";
import { MotionConfig } from "motion/react";
import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { Button } from "../Button";
import { HousePhoto } from "../live/HousePhoto";
import { useHouse } from "../live/HouseProvider";
import { Switch } from "../systems/Switch";
import { RuleLayer } from "./RuleLayer";
import { lampLevels, readyRules, ruleTexts, sentenceOf, type Rule, type Run } from "./rules";
import { Sentence } from "./Sentence";

const photoSizes = "(min-width: 1280px) 792px, (min-width: 1024px) 64vw, 92vw";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Cihazın işini bitirmesi ne kadar sürer (ms)
const workTime = { living: 400, garden: 400, pool: 400, curtain: 2900, door: 900 };

export function RuleBuilder({ lang }: { lang: Lang }) {
  const t = ruleTexts[lang];
  const { house, change, setLamp } = useHouse();
  const [rule, setRule] = useState<Rule>({ when: "sunset", device: "living", action: "on" });
  const [online, setOnline] = useState(true);
  const [run, setRun] = useState<Run | null>(null);
  const lastRun = useRef(0);
  const photo = useRef<HTMLDivElement>(null);

  // Cihazı kuralın öncesindeki ya da sonrasındaki hâline getirir
  function setDevice({ device, action }: Rule, moment: "before" | "after") {
    const after = moment === "after";
    if (action === "lock") {
      change({ locked: after });
    } else if (action === "open" || action === "close") {
      const goal = (action === "close") === after ? 100 : 0;
      // Denemeden önce perde hemen yerine geçer, kural çalışınca yürüyerek gider
      change(after ? { curtainGoal: goal } : { curtain: goal, curtainGoal: goal });
    } else if (device === "living" || device === "garden" || device === "pool") {
      setLamp(device, lampLevels[action][moment]);
    }
  }

  // Kuralı dener: önce tetikleyici görünür, sonra cihaz değişir
  async function tryRule(tried: Rule) {
    const id = ++lastRun.current;
    const started = { id, rule: tried, offline: !online };
    photo.current?.scrollIntoView({ block: "nearest" });

    setDevice(tried, "before");
    // Karanlık salonda perde seçilmez; deneme için ışık biraz açılır
    if (tried.device === "curtain" && house.lamps.living < 50) setLamp("living", 60);
    setRun({ ...started, step: "trigger" });
    await wait(700);
    if (id !== lastRun.current) return; // bu sırada yeni bir deneme başladı

    setDevice(tried, "after");
    setRun({ ...started, step: "changing" });
    await wait(workTime[tried.device]);
    if (id === lastRun.current) setRun({ ...started, step: "done" });
  }

  function statusText() {
    if (!run) return t.idle;
    if (run.step === "trigger") return t.trigger[run.rule.when];
    return `${t.subject[run.rule.device]} ${t[run.step][run.rule.action]}.`;
  }

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="rules-title" className="container-site py-12 lg:py-16">
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end">
          <h2 id="rules-title" className="text-4xl font-semibold tracking-tight md:text-6xl">
            {t.title}
          </h2>
          <p className="max-w-lg text-lg text-muted">{t.text}</p>
        </div>

        <div className="mt-8 lg:mt-12">
          <Sentence lang={lang} rule={rule} onChange={setRule} />
          <p role="status" className="mt-3 text-muted empty:hidden">
            {rule.device === "door" ? t.doorNote : ""}
          </p>
        </div>

        <div className="mt-5 grid gap-x-6 gap-y-4 lg:mt-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
          <div className="grid lg:col-span-4 lg:col-start-9">
            <Button onClick={() => tryRule(rule)}>
              <Play aria-hidden="true" className="size-5" />
              {t.try}
            </Button>
          </div>

          <div ref={photo} className="scroll-mt-20 scroll-mb-16 lg:col-span-8 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <HousePhoto alt={t.houseAlt} sizes={photoSizes}>
              <RuleLayer t={t} run={run} online={online} showDoor={rule.device === "door" || run?.rule.device === "door"} />
            </HousePhoto>
            <p role="status" className="mt-3 text-lg font-semibold">
              {statusText()}
              {/* Fotoğraftaki rozetin ekran okuyucu karşılığı */}
              {run?.step === "done" && run.offline && !online && <span className="sr-only"> {t.local}.</span>}
            </p>
          </div>

          <div className="grid content-start gap-6 lg:col-span-4 lg:col-start-9">
            <div>
              <Switch label={t.internet} on={online} stateText={online ? t.on : t.off} onChange={setOnline} />
              <p aria-live="polite" className="mt-1 text-muted">
                {online ? t.onlineNote : t.offlineNote}
              </p>
            </div>

            <div role="group" aria-labelledby="ready-title">
              <h3 id="ready-title" className="text-xl font-semibold">
                {t.readyTitle}
              </h3>
              {readyRules.map((ready) => (
                <button
                  key={ready.when}
                  type="button"
                  onClick={() => {
                    setRule(ready);
                    tryRule(ready);
                  }}
                  className="mt-1 flex min-h-11 w-full items-center rounded-button py-1 text-left font-semibold text-primary underline decoration-1 underline-offset-4 transition-colors hover:bg-secondary"
                >
                  {sentenceOf(ready, lang)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
