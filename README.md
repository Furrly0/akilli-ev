# Hanea

Kurgusal akıllı ev markası Hanea'nın Türkçe ve İngilizce tanıtım sitesi. Web Tasarımının Temelleri dersinin final projesidir.

**Canlı site:** Yayına alınınca eklenecek.

## Teknolojiler

- Next.js (App Router, statik çıktı), React, TypeScript
- Tailwind CSS
- Motion (animasyon), Lucide (ikon)

Kullanılan bütün araç, skill, font ve görseller [KAYNAKLAR.md](KAYNAKLAR.md) dosyasında.

## Kurulum

Node.js 22 veya üstü gerekir.

```bash
npm install
npm run dev
```

Site `http://localhost:3000` adresinde açılır. Yayın dosyalarını `out/` klasörüne üretmek için:

```bash
npm run build
```

## Klasörler

| Klasör | İçinde ne var |
|---|---|
| `app/` | Sayfalar ve tasarım değerleri (`globals.css`) |
| `components/` | Header, footer, buton, kart ve sayfa bölümleri |
| `content/` | Türkçe ve İngilizce metinler |
| `lib/` | Dil, sayfa adresi ve font ayarları |
| `public/` | Görseller |
