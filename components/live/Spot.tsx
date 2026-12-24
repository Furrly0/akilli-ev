import type { LucideIcon } from "lucide-react";

// Fotoğrafın üstündeki dokunma noktası: 44 px'lik düğme, içinde 32 px'lik işaret.
// x ve y, 1074x756'lık ev fotoğrafındaki yeridir.
type Props = {
  x: number;
  y: number;
  icon: LucideIcon;
  label: string;
  on: boolean;
  onPress: () => void;
};

export function Spot({ x, y, icon: Icon, label, on, onPress }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onPress}
      style={{ left: `${(x / 1074) * 100}%`, top: `${(y / 756) * 100}%` }}
      className="group absolute grid size-11 -translate-1/2 scale-[calc(1/var(--zoom,1))] place-items-center rounded-full"
    >
      <span
        className={`grid size-8 place-items-center rounded-full shadow-card transition duration-200 group-hover:scale-110 group-active:scale-95 ${
          on ? "bg-accent text-dark" : "bg-dark/70 text-on-dark ring-2 ring-on-dark"
        }`}
      >
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-full hidden rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-text group-hover:block group-focus-visible:block"
      >
        {label}
      </span>
    </button>
  );
}
