// Aç/kapa anahtarı. Durum hem renkle hem yazıyla ("Açık" / "Kapalı") gösterilir.
type Props = { label: string; on: boolean; stateText: string; onChange: (on: boolean) => void };

export function Switch({ label, on, stateText, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className="flex min-h-12 w-full items-center gap-3 rounded-button text-left"
    >
      <span className="flex-1 font-semibold">{label}</span>
      <span className="text-sm">{stateText}</span>
      <span
        className={`flex h-7 w-12 items-center rounded-full border-2 px-1 transition-colors ${
          on ? "border-accent bg-accent" : "border-muted"
        }`}
      >
        <span
          className={`size-4 rounded-full transition-transform ${on ? "translate-x-5 bg-text" : "bg-muted"}`}
        />
      </span>
    </button>
  );
}
