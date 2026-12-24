import { homeKeys, makeList, roomLimits, systemKeys, type Choices } from "./rules";
import type { FinderTexts } from "./texts";

// Seçimleri adrese yazar
export function choicesToSearch({ rooms, systems, home }: Choices) {
  return `?oda=${rooms}&oncelik=${systems.join(",")}&ev=${home}`;
}

// Adresteki seçimleri okur. Yalnız izinli değerler kabul edilir; eksik ya da bozuksa null döner.
export function readChoices(search: string): Choices | null {
  const params = new URLSearchParams(search);
  const rooms = Number(params.get("oda"));
  const wanted = params.get("oncelik")?.split(",") ?? [];
  const systems = systemKeys.filter((key) => wanted.includes(key));
  const home = homeKeys.find((key) => key === params.get("ev"));

  const roomsOk = Number.isInteger(rooms) && rooms >= roomLimits.min && rooms <= roomLimits.max;
  if (!roomsOk || !home || systems.length === 0) return null;
  return { rooms, systems, home };
}

// İletişim formunun mesaj kutusuna yazılacak metin
export function choicesToMessage(t: FinderTexts, choices: Choices) {
  const devices = makeList(choices).map((item) =>
    t.message.item
      .replace("{name}", t.devices[item.device].name)
      .replace("{count}", String(item.count))
      .replace("{unit}", item.set ? t.set : t.piece),
  );
  return [
    t.message.hello,
    "",
    `${t.message.home}: ${t.roomCounts[choices.rooms - 1]} · ${t.homes[choices.home]}`,
    `${t.message.systems}: ${choices.systems.map((key) => t.systems[key]).join(", ")}`,
    "",
    t.message.list,
    ...devices,
  ].join("\n");
}
