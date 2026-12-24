// Zil kamerasının görüntüsü: kapıda elinde paketle bekleyen kurye.
// Televizyonun içinde x, y, width, height ile küçük; tablette className ile büyük durur.
type Props = { x?: number; y?: number; width?: number; height?: number; className?: string };

export function DoorScene(size: Props) {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 90" {...size}>
      <image href="/gorseller/kapi-zili.webp" width="160" height="90" preserveAspectRatio="xMidYMid slice" />
    </svg>
  );
}
