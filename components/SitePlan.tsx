// Hanea Evleri'nin kuşbakışı planı: ortada iki şeritli yol, iki yanda 4'er ev, en arkada otopark.
const houses = [0, 1, 2, 3];

export function SitePlan({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 900 520" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <rect x="20" y="20" width="860" height="480" rx="6" />
      <path d="M0 230h700M0 290h700" />
      <path d="M0 260h700" strokeDasharray="18 14" />
      {[20, 290].map((top) =>
        houses.map((i) => {
          const x = 20 + i * 170;
          const upper = top === 20;
          return (
            <g key={`${top}-${i}`}>
              <path d={`M${x + 170} ${top}v210`} />
              <rect x={x + 45} y={upper ? 105 : 315} width="80" height="90" />
              <path d={`M${x + 45} ${upper ? 135 : 345}h80`} />
              <rect x={x + 40} y={upper ? 42 : 444} width="90" height="34" rx="4" />
              <path d={`M${x + 85} ${upper ? 195 : 290}v${upper ? 35 : 25}`} />
            </g>
          );
        }),
      )}
      {houses.concat(4, 5, 6, 7).map((i) => (
        <path key={i} d={`M770 ${60 + i * 50}h110`} />
      ))}
      <path d="M770 60v350" />
    </svg>
  );
}
