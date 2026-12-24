import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { finderTexts } from "@/components/finder/texts";
import { SitePlan } from "@/components/SitePlan";
import { getDictionary, readLang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/[lang]/iletisim">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(await readLang(params), "contact");
}

export default async function ContactPage({ params }: Props) {
  const lang = await readLang(params);
  const { contact } = getDictionary(lang);

  return (
    <section className="mx-auto grid max-w-[100rem] gap-6 px-5 pb-20 pt-4 lg:grid-cols-12 lg:px-6 lg:pb-28">
      {/* Yeşil panel: başlık, sonra ne olacağı ve sitenin planı */}
      <div className="dark-zone relative overflow-hidden rounded-frame bg-primary p-7 text-on-primary md:p-12 lg:col-span-5">
        <SitePlan className="pointer-events-none absolute -bottom-24 -right-64 hidden w-184 text-secondary opacity-30 lg:block" />
        <div className="relative">
          <h1 className="text-[2.75rem] font-semibold leading-none tracking-tight md:text-7xl">{contact.title}</h1>
          <p className="mt-6 max-w-md text-lg">{contact.text}</p>
          <h2 className="mt-12 text-2xl font-semibold">{contact.nextTitle}</h2>
          <ul className="mt-4 max-w-md">
            {contact.next.map((step) => (
              <li key={step} className="border-t border-secondary/50 py-4">
                {step}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div id="form" className="scroll-mt-24 rounded-frame bg-surface p-6 md:p-12 lg:col-span-7">
        <ContactForm t={contact.form} finder={finderTexts[lang]} />
      </div>
    </section>
  );
}
