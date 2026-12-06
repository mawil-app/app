import type { MetadataRoute } from "next";
import { brand } from "@mawil/shared";

/** يجعل الموقع قابلاً للتثبيت على الشاشة الرئيسية للجوال كتطبيق */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${brand.nameAr} — ${brand.storeLineAr}`,
    short_name: brand.nameAr,
    description: brand.taglineAr,
    lang: "ar",
    dir: "rtl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#050d0c",
    theme_color: "#050d0c",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{ name: brand.agentNameAr, url: "/ask" }],
  };
}
