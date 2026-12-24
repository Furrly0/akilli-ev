import { getDictionary, languages } from "@/lib/i18n";
import { pageHref, pages } from "@/lib/pages";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

// llms.txt: yapay zekâ arama motorları için sitenin kısa özeti ve sayfa listesi
export function GET() {
  const lists = languages.map((lang) => {
    const texts = getDictionary(lang);
    const links = pages.map(
      ({ key }) => `- [${texts.nav[key]}](${siteUrl}${pageHref(lang, key)}): ${texts[key].metaDescription}`,
    );
    return `## ${lang === "tr" ? "Sayfalar" : "Pages"}\n\n${links.join("\n")}`;
  });
  const { site } = getDictionary("tr");
  const text = `# ${site.name}\n\n> ${site.tagline} ${site.note}\n\n${lists.join("\n\n")}\n`;

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
