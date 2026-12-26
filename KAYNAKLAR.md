# Kaynaklar

Projede kullanılan paketler, yapay zekâ araçları, skill'ler, görseller ve fontlar. Yeni bir şey eklenince bu liste de güncellenir.

## Yapay zekâ araçları

| Araç | Ne için kullanıldı |
|---|---|
| Claude Code (Opus 5.6, Sonnet) | Planlama, kod yazımı, denetim |
| Gemini Neon (Antigravity) | Ev görsellerinin üretimi, tasarımda ikinci görüş |
| Gemini Carbon (Antigravity) | Siteyi ilk kez gören biri gibi eleştirme |
| Google Flow (Nano Banana 3) | Araçların, otoparkın ve evin akşam görsellerinin üretimi |

## Programlar

| Program | Ne için kullanıldı |
|---|---|
| Blender 5.3 | Hanea Evleri yerleşiminin 3D modeli |

## Skill'ler

| Skill | Kaynak | Ne için |
|---|---|---|
| impeccable 4.13.20 | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Tasarım kalitesi ve denetimi |
| choreograph | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Animasyonları planlama |
| review-animations | [emilkowalski/skills](https://github.com/emilkowalski/skills) | Animasyonları denetleme |
| accessibility | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Erişilebilirlik |
| seo | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | Arama motoru uyumu |

## Paketler

| Paket | Sürüm | Ne için |
|---|---|---|
| Next.js | 16.5.3 | Site altyapısı, düz HTML çıktısı |
| React | 19.3.1 | Bileşenler |
| TypeScript | 5.9.3 | Hataları yazarken yakalama |
| Tailwind CSS | 4.3.5 | Stil |
| Motion | 15.0.3 | Animasyon |
| Lucide | 1.96.0 | İkonlar |
| sharp | 0.35.6 | Görselleri küçültme |
| ESLint | 9.39.5 | Kod denetimi |

## Fontlar

| Font | Kullanım | Kaynak |
|---|---|---|
| Bricolage Grotesque | Başlıklar | Google Fonts |
| Manrope | Metinler | Google Fonts |

## Görseller

| Görsel | Nerede | Nasıl yapıldı |
|---|---|---|
| `public/gorseller/ev-yeni.webp` | Bir Gün 12.30 | Yerleşim Blender’da modellendi, gerçek fotoğraf görünümüne yapay zekâ çevirdi (Antigravity, Gemini görsel modeli) |
| `public/gorseller/ev-tur.avif` | Ana sayfa ev turu | `ev-yeni.webp` evine televizyon yapay zekâ ile eklendi (Google Flow, Nano Banana 3); kırpılmamış tam kare |
| `public/gorseller/koridor-*.webp` | Bir Gün, hareket sensörü | Yapay zekâ ile üretildi (Antigravity, Gemini görsel modeli); karanlık hâli aydınlık hâlinden düzenlendi |
| `public/gorseller/gun-1830-once.webp`, `film-once.webp` | Bir Gün, ışık yanmadan ve film modu açılmadan önce | Aynı sahnelerin yapay zekâ ile düzenlenmiş hâli |
| `public/gorseller/gun-*.webp` | Hanea’da Bir Gün | Yapay zekâ ile üretildi (Antigravity, Gemini görsel modeli); 12.30’daki evin yerleşimi Blender’dan, 08.30 eski ev görselinden kırpıldı |
| `public/gorseller/sistem-*.webp` | Akıllı Sistemler | Aynı yapay zekâ ev görsellerinden kırpıldı |
| `public/gorseller/arac-ici.webp` | Hanea’da Bir Gün, araç ekranı | Yapay zekâ ile üretildi (Google Flow, Nano Banana 3); ekrandaki panel kodla yapıldı |
| `public/gorseller/ev-kapali.webp` | Ana sayfa ev turu, ikiye ayrılan ön duvar | `ev-yeni.webp` üzerine kapalı cephe yapay zekâ ile eklendi (Google Flow, Nano Banana 3); duvarın ayrılması kodla yapıldı |
| `public/gorseller/ev-gunduz.avif`, `ev-aksam.avif`, `isik-*.avif` | Akıllı Sistemler, dokunulan ev | `ev-yeni.webp` evine televizyon, oyun konsolu ve iç kameralar yapay zekâ ile eklendi, robotlar silindi, akşam hâlleri üretildi (Google Flow, Nano Banana 3); her odanın ışığı ayrı katmana kodla kesildi |
| `public/gorseller/kapi-zili.webp`, `film-karesi.webp` | Akıllı Sistemler, zil kamerası ve televizyondaki film | Yapay zekâ ile üretildi (Google Flow, Nano Banana 3); kurye gerçek bir kişi değil |
| `public/gorseller/oda/*.avif` (`carport`, `garden`, `kids`, `study` dışında) | Akıllı Sistemler, "Evde gez" ve iç kameralar: giriş, salon, mutfak, teknik oda, yatak odası, banyo | Işıklı fotoğraflar ve salonun perdeli, karanlık kareleri yapay zekâ ile üretildi (Gemini Neon, Nano Banana 3); öbür odaların karanlık kareleri kendi betiğimizle hesaplandı |
| `public/gorseller/oda/garden-*.avif`, `kids-*.avif`, `study-*.avif` | Akıllı Sistemler, "Evde gez": bahçe, çocuk odası, çalışma odası | Işıklı ve ışıksız fotoğraflar yapay zekâ ile üretildi (Google Flow, Nano Banana 3); çim robotu ve stor perde aynı fotoğraflardan kodla kesildi |
| `public/gorseller/oda/carport.avif` | Akıllı Sistemler, "Evde gez": otopark | Yapay zekâ ile üretildi (Google Flow, Nano Banana 3); arabalar özgün, marka ve logo yok |
| `public/gorseller/oda/carport-*-yok.avif`, `carport-*-far.avif` | Akıllı Sistemler, "Evde gez": arabanın yeri boşken ve farları yanarken | Otopark görselinden yapay zekâ ile düzenlendi (Google Flow, Nano Banana 3), yalnız arabanın çevresi kodla kesildi |
| `public/video/otopark/*.mp4` | Akıllı Sistemler, "Evde gez": arabaların çıkışı ve dönüşü | Otopark görselinden yapay zekâ ile üretildi (Google Flow, Veo); hız, kesim ve ters oynatma FFmpeg ile yapıldı, ses yok |
| `public/video/ana/araba.mp4`, `ucus.mp4`, `ucus-kucuk.mp4` | Ana sayfa ve Hakkımızda: siteden çıkan araba; ana sayfa: kaydırdıkça eve uçuş | Sitenin kendi görsellerinden yapay zekâ ile üretildi (Google Flow, Veo); parçalar FFmpeg ile birleştirildi, ses yok |
| `public/gorseller/site-kapali.webp` | Ana sayfa açılışı ve Hakkımızda | Yerleşim Blender’da modellendi, gerçek fotoğraf görünümüne yapay zekâ çevirdi (Antigravity, Gemini görsel modeli); ilk evin ön cephesi sonradan kapatıldı (Google Flow, Nano Banana 3) |
| `public/gorseller/paylasim.jpg` | Paylaşım kartı (Open Graph) | `ev-yeni.webp` ile aynı görselden kırpıldı |
| `app/icon.svg` | Tarayıcı sekmesi simgesi | Kodla çizildi |
| Site planı çizimi | Ana sayfa, yeşil bölüm | Kodla çizildi (`components/SitePlan.tsx`) |
