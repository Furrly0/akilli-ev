// İç sayfaların üst bölümü: büyük başlık ve kısa giriş
export function PageIntro({ title, text }: { title: string; text: string }) {
  return (
    <section className="container-site grid-site pt-16 md:pt-24">
      <h1 className="col-span-full text-4xl font-semibold md:text-6xl lg:col-span-8">{title}</h1>
      <p className="col-span-full text-lg text-muted md:col-span-6 lg:col-span-6">{text}</p>
    </section>
  );
}
