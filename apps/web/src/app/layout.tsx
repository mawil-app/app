import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { brand } from "@mawil/shared";
import "./globals.css";

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: `${brand.nameAr} — ${brand.storeLineAr}`,
  description: `${brand.nameAr}: ${brand.taglineAr}. الأنظمة السعودية، اسأل موئل، الترجمة القانونية، التحكيم، تأسيس الشركات.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${plexArabic.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
