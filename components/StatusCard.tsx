import type { LucideIcon } from "lucide-react";

// Evin o anki durumunu gösteren kart. Amber çubuk yalnız "şu an açık" demektir.
export function StatusCard(props: { icon: LucideIcon; label: string; value: string; level: number }) {
  const { icon: Icon, label, value, level } = props;
  return (
    <div className="rounded-card bg-surface p-4 text-text shadow-card">
      <p className="flex items-center gap-2 text-sm text-muted">
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {label}
      </p>
      <p className="mt-1 font-heading text-2xl font-semibold">{value}</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
        <div className="h-full rounded-full bg-accent" style={{ width: `${level}%` }} />
      </div>
    </div>
  );
}
