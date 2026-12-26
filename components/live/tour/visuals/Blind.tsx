// Stor perde: hazırlanmış uzun kumaş, pencerenin kutusunda yukarıdan aşağı kayar.
// Kalkıkken fotoğraftaki storun kendisi görünür, bu parça gizlenir.
type Props = {
  room: "kids" | "study";
  x: number;
  width: number;
  bottom: number; // kalkık storun alt kenarı
  height: number; // kumaşın boyu
  down: number; // ne kadar iner
  area: string; // kumaşın görünebildiği yer
  closed: boolean;
  lamp: number; // odanın ışığı (%)
};

export function Blind({ room, x, width, bottom, height, down, area, closed, lamp }: Props) {
  const cloth = { x, y: bottom - height, width, height, preserveAspectRatio: "none" };
  return (
    <>
      {/* Pencereden gelen akşam ışığı kesilince oda biraz kararır */}
      <rect
        width="1344"
        height="756"
        className="fill-dark transition-opacity duration-3000 ease-in-out motion-reduce:transition-none"
        style={{ opacity: closed ? 0.3 * (1 - lamp / 100) : 0 }}
      />
      <clipPath id={`tour-blind-${room}`}>
        <path d={area} />
      </clipPath>
      <g clipPath={`url(#tour-blind-${room})`}>
        <g
          className="transition-[transform,visibility] duration-3000 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateY(${closed ? down : 0}px)`, visibility: closed ? "visible" : "hidden" }}
        >
          <image href={`/gorseller/oda/${room}-stor-kapali.avif`} {...cloth} />
          <image href={`/gorseller/oda/${room}-stor-acik.avif`} {...cloth} className="transition-opacity duration-600" style={{ opacity: lamp / 100 }} />
        </g>
      </g>
    </>
  );
}
