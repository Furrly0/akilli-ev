import { ChevronDown } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { actionsOf, deviceKeys, ruleTexts, whenKeys, wordOrder, type Rule } from "./rules";

type BlankProps<Key extends string> = {
  label: string;
  value: Key;
  options: Key[];
  names: Record<Key, string>;
  onChange: (key: Key) => void;
  after?: string; // boşluktan sonraki noktalama
};

// Cümledeki boşluk: görünen yazının üstünde tarayıcının kendi listesi durur.
// Böylece boşluk yazı kadar geniş olur, telefonda da alışılmış liste açılır.
function Blank<Key extends string>({ label, value, options, names, onChange, after }: BlankProps<Key>) {
  return (
    <span className="inline-block whitespace-nowrap">
      <span className="relative inline-flex min-h-12 items-center gap-1 rounded-window border-b-3 border-primary text-primary transition-colors hover:bg-secondary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary">
        <span aria-hidden="true">{names[value]}</span>
        <ChevronDown aria-hidden="true" className="size-[0.6em] shrink-0" />
        <select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value as Key)}
          className="absolute inset-0 size-full cursor-pointer bg-surface font-body text-base text-text opacity-0"
        >
          {options.map((key) => (
            <option key={key} value={key}>
              {names[key]}
            </option>
          ))}
        </select>
      </span>
      {after}
    </span>
  );
}

type Props = { lang: Lang; rule: Rule; onChange: (rule: Rule) => void };

export function Sentence({ lang, rule, onChange }: Props) {
  const t = ruleTexts[lang];
  const last = wordOrder[lang][1];

  const blanks = {
    device: (
      <Blank
        key="device"
        label={t.deviceLabel}
        value={rule.device}
        options={deviceKeys}
        names={t.device}
        after={last === "device" ? "." : ""}
        onChange={(device) => {
          // Yeni cihaz aynı işi yapamıyorsa onun ilk işi seçilir
          const actions = actionsOf[device];
          onChange({ ...rule, device, action: actions.includes(rule.action) ? rule.action : actions[0] });
        }}
      />
    ),
    action: (
      <Blank
        key="action"
        label={t.actionLabel}
        value={rule.action}
        options={actionsOf[rule.device]}
        names={t.action}
        after={last === "action" ? "." : ""}
        onChange={(action) => onChange({ ...rule, action })}
      />
    ),
  };

  return (
    <div
      role="group"
      aria-label={t.title}
      className="flex flex-wrap gap-x-[0.3em] gap-y-2 font-heading text-[1.75rem] leading-tight font-semibold tracking-tight md:text-5xl"
    >
      <Blank
        label={t.whenLabel}
        value={rule.when}
        options={whenKeys}
        names={t.when}
        after={lang === "en" ? "," : ""}
        onChange={(when) => onChange({ ...rule, when })}
      />
      {wordOrder[lang].map((part) => blanks[part])}
    </div>
  );
}
