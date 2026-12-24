// Tabletteki kalın sürgü: çubuğun kendisi dolar, her yerinden tutulur.
// Altta tarayıcının kendi sürgüsü var; klavye ve ekran okuyucu onunla çalışır.
type Props = {
  label: string;
  value: number;
  valueText: string;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
};

export function Slider({ label, value, valueText, onChange, min = 0, max = 100, step = 1 }: Props) {
  const filled = ((value - min) / (max - min)) * 100;

  return (
    <label className="relative flex h-14 items-center justify-between overflow-hidden rounded-button bg-bg px-4 font-semibold focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-primary">
      <span className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${filled}%` }} />
      <span className="relative">{label}</span>
      <span className="relative tabular-nums">{valueText}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={(event) => onChange(Number(event.target.value))}
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </label>
  );
}
