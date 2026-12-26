import climate from "@/content/live/climate.json";
import appliances from "@/content/live/devices/appliances.json";
import indoor from "@/content/live/devices/indoor.json";
import devices from "@/content/live/devices/names.json";
import robots from "@/content/live/devices/robots.json";
import tv from "@/content/live/devices/tv.json";
import energy from "@/content/live/energy.json";
import house from "@/content/live/house.json";
import security from "@/content/live/security.json";
import tour from "@/content/live/tour.json";
import type { Lang } from "@/lib/i18n";

// Her sistemin metni kendi dosyasında; burada tek pakette birleşir.
// "&" iki dilin bütün anahtarlarını ister: birinde eksik kalırsa TypeScript hata verir.
export type HouseTexts = typeof house.tr &
  typeof house.en & {
    climate: typeof climate.tr & typeof climate.en;
    security: typeof security.tr & typeof security.en;
    energy: typeof energy.tr & typeof energy.en;
    devices: typeof devices.tr & typeof devices.en;
    robots: typeof robots.tr & typeof robots.en;
    tv: typeof tv.tr & typeof tv.en;
    indoor: typeof indoor.tr & typeof indoor.en;
    appliances: typeof appliances.tr & typeof appliances.en;
    tour: typeof tour.tr & typeof tour.en;
  };

export function getHouseTexts(lang: Lang): HouseTexts {
  return {
    ...house[lang],
    climate: climate[lang],
    security: security[lang],
    energy: energy[lang],
    devices: devices[lang],
    robots: robots[lang],
    tv: tv[lang],
    indoor: indoor[lang],
    appliances: appliances[lang],
    tour: tour[lang],
  };
}
