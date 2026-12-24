// Yan yana iki seçenekli düğme grubu. value boşsa (null) hiçbiri seçili değildir.
type Props<Key extends string> = {
  label: string;
  options: { key: Key; text: string }[];
  value: Key | null;
  onChange: (key: Key) => void;
};

export function Choice<Key extends string>({ label, options, value, onChange }: Props<Key>) {
  return (
    <div role="group" aria-label={label}>
      <p aria-hidden="true" className="text-sm font-semibold">
        {label}
      </p>
      <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-button bg-surface p-1">
        {options.map(({ key, text }) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === value}
            onClick={() => onChange(key)}
            className={`min-h-11 rounded-small px-1 text-sm font-semibold transition-colors ${
              key === value ? "bg-primary text-on-primary" : "hover:bg-secondary"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
