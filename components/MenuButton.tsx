import type { Ref } from "react";

type Props = { ref: Ref<HTMLButtonElement>; open: boolean; label: string; onClick: () => void };

const line = "absolute left-0 h-0.5 w-5 rounded-full bg-current transition-transform duration-300";

// İki ince çizgi. Menü açılınca çizgiler dönüp çarpı olur.
export function MenuButton({ ref, open, label, onClick }: Props) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-controls={open ? "mobile-nav" : undefined}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-[0.6rem] hover:bg-secondary"
    >
      <span aria-hidden="true" className="relative h-2.5 w-5">
        <span className={`${line} top-0 ${open ? "translate-y-1 rotate-45" : ""}`} />
        <span className={`${line} bottom-0 ${open ? "-translate-y-1 -rotate-45" : ""}`} />
      </span>
    </button>
  );
}
