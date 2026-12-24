// İç sayfaların üst bölümü: büyük başlık ve kısa giriş
export function PageIntro({ title, text }: { title: string; text: string }) {
  return (
    <section className="container-site grid-site py-16 md:py-28">
      <h1 className="col-span-full text-[2.75rem] font-semibold leading-none tracking-tight md:text-7xl lg:col-span-10 lg:text-8xl">{title}</h1>
      <p className="col-span-full text-lg text-muted md:col-span-6 lg:col-span-6">{text}</p>
    </section>
  );
}
