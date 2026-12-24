import Link from "next/link";
import type { getDictionary, Lang } from "@/lib/i18n";
import { pageHref, pages } from "@/lib/pages";

type Texts = Pick<ReturnType<typeof getDictionary>, "nav" | "site">;

export function Footer({ lang, texts }: { lang: Lang; texts: Texts }) {
  const { nav, site } = texts;
  return (
    <footer className="dark-zone overflow-hidden bg-dark text-on-dark">
      <div className="container-site flex flex-col gap-10 pt-16 md:flex-row md:justify-between lg:pt-20">
        <div className="max-w-sm">
          <p className="text-lg">{site.tagline}</p>
          <p className="mt-2 text-sm text-secondary">{site.note}</p>
        </div>
        <ul className="grid gap-x-12 sm:grid-cols-2">
          {pages.map(({ key }) => (
            <li key={key}>
              <Link href={pageHref(lang, key)} className="flex min-h-11 items-center hover:underline">
                {nav[key]}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {/* Dev marka yazısı: süs olduğu için ekran okuyucu atlar */}
      <p
        aria-hidden="true"
        className="mt-12 -mb-[4vw] text-center font-heading text-[29vw] font-semibold uppercase leading-[0.8] tracking-tight text-primary"
      >
        {site.name}
      </p>
    </footer>
  );
}
