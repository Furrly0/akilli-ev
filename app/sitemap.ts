import type { MetadataRoute } from "next";
import { languages } from "@/lib/i18n";
import { pageHref, pages } from "@/lib/pages";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

// sitemap.xml: her sayfanın Türkçe ve İngilizce adresi, birbirinin karşılığıyla
export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap(({ key }) =>
    languages.map((lang) => ({
      url: siteUrl + pageHref(lang, key),
      alternates: {
        languages: { tr: siteUrl + pageHref("tr", key), en: siteUrl + pageHref("en", key) },
      },
    })),
  );
}
