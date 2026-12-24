import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // Site düz HTML dosyaları olarak çıkar
  images: { unoptimized: true }, // Görselleri biz önceden küçültüyoruz
  trailingSlash: true, // /tr/ adresi tr/index.html dosyasına denk gelir
  experimental: { globalNotFound: true }, // Özel 404 sayfası: app/global-not-found.tsx
};

export default nextConfig;
