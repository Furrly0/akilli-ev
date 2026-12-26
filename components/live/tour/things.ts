import { readDevice } from "../devices/devices";
import type { Change } from "../HouseProvider";
import type { House } from "../state";
import type { HouseTexts } from "../texts";
import type { Control } from "./types";

type ThingState = {
  on: boolean;
  status: string; // listede ve ekran okuyucuda yazan kısa durum
  press?: Change; // dokununca hemen ne olur; yoksa yalnız ayarı açılır
};

// Eşyanın şu anki hâli: fotoğraftaki etiket de listedeki satır da buradan okur
export function readThing(control: Control, house: House, t: HouseTexts): ThingState {
  const word = (on: boolean) => (on ? t.on : t.off);

  switch (control.kind) {
    case "lamp": {
      const { lamp } = control;
      const level = house.lamps[lamp];
      const status = level > 0 ? t.light.percent.replace("{n}", String(level)) : t.off;
      return { on: level > 0, status, press: (now) => ({ lamp, lamps: { ...now.lamps, [lamp]: now.lamps[lamp] > 0 ? 0 : 80 } }) };
    }
    case "device":
      return readDevice(control.device, house, t.devices.status);
    case "toggle": {
      const { toggle } = control;
      const on = house[toggle];
      // Kaçak ve kesinti yanlışlıkla başlamasın: dokununca yalnız ayarı açılır. Batarya, şebeke kesilince çalışır.
      if (toggle === "leak") return { on, status: t.tour.status[on ? "leak" : "dry"] };
      if (toggle === "grid") return { on: !on, status: t.tour.status[on ? "gridOn" : "gridOff"] };
      if (toggle === "kidsBlind" || toggle === "studyBlind") {
        return { on, status: t.tour.status[on ? "blindDown" : "blindUp"], press: (now) => ({ [toggle]: !now[toggle] }) };
      }
      const status = toggle === "car" ? t.tour.status[on ? "charging" : "unplugged"] : word(on);
      return { on, status, press: (now) => ({ [toggle]: !now[toggle] }) };
    }
    case "heat":
      if (control.byWindow && house.window) return { on: false, status: t.tour.status.windowOpen };
      return { on: house.heat > 19, status: `${house.heat}°` };
    case "lock":
      return { on: house.locked, status: house.locked ? t.summary.locked : t.summary.open };
    case "bell":
      return { on: house.bell, status: house.bell ? t.devices.status.door : t.tour.status.quiet, press: (now) => ({ bell: !now.bell }) };
  }
}
