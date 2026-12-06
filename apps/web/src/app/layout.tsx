import type { Metadata, Viewport } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import { brand } from "@mawil/shared";
import Onboarding from "@/components/Onboarding";
import PersonalizeGate from "@/components/Personalize";
import AuthProvider from "@/components/auth/AuthProvider";
import "./globals.css";

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: `${brand.nameAr} — ${brand.storeLineAr}`,
  description: `${brand.nameAr}: ${brand.taglineAr}. مكتبة الأنظمة الخليجية، والبحث القانوني الذكي، والخدمات القانونية.`,
  applicationName: brand.nameAr,
  appleWebApp: { capable: true, title: brand.nameAr, statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#f8f7f3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${plexArabic.variable} ${alexandria.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          {children}
          <Onboarding />
          <PersonalizeGate />
        </AuthProvider>
      </body>
    </html>
  );
}
