import type { Metadata } from "next";
import { defaultLang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Hanea",
  robots: { index: false },
};

// Site düz HTML olduğu için sunucu yönlendirmesi yok: ana adres Türkçe sayfaya buradan geçer.
export default function RedirectPage() {
  const target = `/${defaultLang}/`;

  return (
    <main className="p-6">
      <meta httpEquiv="refresh" content={`0; url=${target}`} />
      <a href={target}>Hanea</a>
    </main>
  );
}
