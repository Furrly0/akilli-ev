import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { Logo } from "@/components/Logo";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | Hanea",
  description: "Aradığınız sayfa bulunamadı. The page you are looking for could not be found.",
};

// Düz HTML yayınında tek bir 404 dosyası olur. Ziyaretçinin dilini bilemediğimiz için iki dili birlikte gösterir.
export default function GlobalNotFound() {
  return (
    <html lang="tr" className={fontVariables}>
      <body>
        <main className="container-site flex min-h-dvh flex-col justify-center py-16">
          <Logo name="Hanea" />
          <h1 className="mt-10 text-4xl font-semibold md:text-6xl">Burada kimse oturmuyor.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.
          </p>
          <p lang="en" className="mt-2 max-w-xl text-lg text-muted">
            Nobody lives here. This page may have moved, or it never existed.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/tr/">Ana sayfaya dön</ButtonLink>
            <span lang="en">
              <ButtonLink href="/en/" variant="secondary">
                Back to home
              </ButtonLink>
            </span>
          </div>
        </main>
      </body>
    </html>
  );
}
