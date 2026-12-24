import Link from "next/link";
import { Logo } from "@/components/Logo";
import type { getDictionary, Lang } from "@/lib/i18n";
import { pageHref, pages } from "@/lib/pages";

type Texts = Pick<ReturnType<typeof getDictionary>, "nav" | "site">;

export function Footer({ lang, texts }: { lang: Lang; texts: Texts }) {
  const { nav, site } = texts;
  return (
    <footer className="mt-24 border-t border-secondary bg-surface">
      <div className="container-site flex flex-col gap-8 py-12 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <Logo name={site.name} />
          <p className="mt-4">{site.tagline}</p>
          <p className="mt-2 text-sm text-muted">{site.note}</p>
        </div>
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {pages.map(({ key }) => (
            <li key={key}>
              <Link
                href={pageHref(lang, key)}
                className="flex min-h-11 items-center hover:text-primary hover:underline"
              >
                {nav[key]}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
