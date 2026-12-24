"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { choicesToMessage, readChoices } from "@/components/finder/share";
import type { FinderTexts } from "@/components/finder/texts";
import type { getDictionary } from "@/lib/i18n";

type Texts = ReturnType<typeof getDictionary>["contact"]["form"];
type Field = "name" | "email" | "message";
type Status = "idle" | "sending" | "sent" | "failed";

// Form servisinin adresi (Vercel'de ortam değişkeni). Boşsa mesaj gönderilmez, ziyaretçiye de öyle söylenir.
const formUrl = process.env.NEXT_PUBLIC_FORM_URL;

const box =
  "mt-2 block w-full rounded-button border bg-surface px-4 py-3.5 text-lg aria-invalid:border-error border-muted";

export function ContactForm({ t, finder }: { t: Texts; finder: FinderTexts }) {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [filled, setFilled] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const topic = useRef<HTMLSelectElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);

  // "Evime uygun sistem" bölümünden gelindiyse seçimler adrestedir: mesajı ve konuyu doldur
  useEffect(() => {
    const choices = readChoices(window.location.search);
    if (!choices || !topic.current || !message.current || message.current.value) return;
    message.current.value = choicesToMessage(finder, choices);
    // Tek öncelik varsa konu odur, birden fazlaysa "Genel soru" kalır
    if (choices.systems.length === 1) topic.current.value = finder.systems[choices.systems[0]];
    setFilled(true);
  }, [finder]);

  // Alanları denetler; boş nesne dönerse hata yoktur
  function check(data: FormData) {
    const value = (field: Field) => String(data.get(field) ?? "").trim();
    const found: Partial<Record<Field, string>> = {};
    if (value("name").length < 2) found.name = t.nameError;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) found.email = t.emailError;
    if (value("message").length < 10) found.message = t.messageError;
    return found;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const found = check(data);
    setErrors(found);
    setStatus("idle");

    // İlk hatalı alana git
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      return;
    }
    if (!formUrl) return setStatus("failed");

    setStatus("sending");
    try {
      const answer = await fetch(formUrl, { method: "POST", body: data, headers: { Accept: "application/json" } });
      setStatus(answer.ok ? "sent" : "failed");
      if (answer.ok) form.current?.reset();
    } catch {
      setStatus("failed");
    }
  }

  // Her alanın ortak bağlantıları: etiket, hata yazısı ve kırmızı çerçeve
  const link = (field: Field) => ({
    id: field,
    name: field,
    required: true,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
    className: box,
    onChange: () => setErrors({ ...errors, [field]: undefined }), // yazmaya başlayınca hata silinir
  });
  const error = (field: Field) =>
    errors[field] && (
      <p id={`${field}-error`} className="mt-2 flex items-center gap-2 font-semibold text-error">
        <CircleAlert aria-hidden="true" className="size-5 shrink-0" />
        {errors[field]}
      </p>
    );

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="grid gap-6">
      {filled && status !== "sent" && <p className="rounded-card bg-secondary p-5 font-semibold">{finder.message.filled}</p>}
      <div>
        <label htmlFor="name" className="font-semibold">{t.name}</label>
        <input type="text" autoComplete="name" {...link("name")} />
        {error("name")}
      </div>
      <div>
        <label htmlFor="email" className="font-semibold">{t.email}</label>
        <input type="email" autoComplete="email" {...link("email")} />
        {error("email")}
      </div>
      <div>
        <label htmlFor="topic" className="font-semibold">{t.topic}</label>
        <select ref={topic} id="topic" name="topic" className={box}>
          {t.topics.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="message" className="font-semibold">{t.message}</label>
        <textarea ref={message} rows={5} {...link("message")} className={`${box} field-sizing-content min-h-44`} />
        {error("message")}
      </div>

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? t.sending : t.send}
        </Button>
        <p className="text-sm text-muted">{t.privacy}</p>
      </div>

      {/* Sonuç mesajı: ekran okuyucu da duyar */}
      <div role="status">
        {status === "sent" && (
          <p className="flex items-center gap-3 rounded-card bg-secondary p-5 font-semibold">
            <CircleCheck aria-hidden="true" className="shrink-0 text-primary" />
            {t.sent}
          </p>
        )}
        {status === "failed" && (
          <p className="flex items-center gap-3 rounded-card border-2 border-error p-5 font-semibold text-error">
            <CircleAlert aria-hidden="true" className="shrink-0" />
            {t.failed}
          </p>
        )}
      </div>
    </form>
  );
}
