import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { fontVariables } from "@/lib/fonts";
import { getDictionary, languages, readLang } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import "../globals.css";

// Sayfalardaki kısa adresler (/tr/ gibi) bu adresin önüne eklenerek tamamlanır
export const metadata: Metadata = { metadataBase: new URL(siteUrl) };

// Yalnız /tr/ ve /en/ üretilir, başka bir dil adresi 404 verir.
export const dynamicParams = false;

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = await readLang(params);
  const { nav, navHint, ui, site } = getDictionary(lang);

  // Arama motorları için yapılandırılmış veri (JSON-LD, schema.org)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: `${siteUrl}/${lang}/`,
    inLanguage: lang,
    description: `${site.tagline} ${site.note}`,
    publisher: { "@type": "Organization", name: site.name, url: siteUrl, logo: `${siteUrl}/icon.svg` },
  };

  return (
    <html lang={lang} className={fontVariables} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <a href="#icerik" className="skip-link">
          {ui.skip}
        </a>
        <Header lang={lang} texts={{ nav, navHint, ui, site }} />
        <main id="icerik" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <Footer lang={lang} texts={{ nav, site }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
