// Küçük lamba: odanın aydınlık fotoğrafı, yalnız lambanın çevresinde (mask) görünür.
// Böylece duvar ve eşya gerçekten aydınlanır. tint: üstüne düşen renk.
type Props = { photo: string; mask: string; level: number; tint?: string; filter?: string };

export function LampGlow({ photo, mask, level, tint, filter }: Props) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-600 ease-out"
      style={{ opacity: level, maskImage: mask }}
    >
      <div className="absolute inset-0" style={{ background: `url(${photo}) 0 0 / 100% 100%`, filter }} />
      {tint && <div className="absolute inset-0" style={{ background: tint }} />}
    </div>
  );
}
