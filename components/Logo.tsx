// Ev biçimi ve içinde yanan pencere. Renkler tasarım değişkenlerinden gelir; light, koyu zemin içindir.
export function Logo({ name, light = false }: { name: string; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
        <path d="M3 9.5 16 5l13 4.5V28H3z" className={light ? "fill-on-primary" : "fill-primary"} />
        <rect x="18" y="15" width="6" height="13" className="fill-accent" />
        <rect x="8" y="15" width="6" height="6" className={light ? "fill-primary" : "fill-surface"} />
      </svg>
      <span className="font-heading text-2xl font-semibold tracking-tight">{name}</span>
    </span>
  );
}
