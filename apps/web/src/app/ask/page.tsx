import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import SiteHeader from "@/components/SiteHeader";
import AskChat from "./AskChat";

export const metadata: Metadata = {
  title: `${brand.agentNameAr} — ${brand.nameAr}`,
  description: "اسأل عن الأنظمة السعودية، ويجيبك موئل من نصوص المواد مع الاستشهاد بها.",
};

export default function AskPage() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(183,173,208,0.25),transparent_65%)]"
      />
      <SiteHeader />
      <main className="relative z-10 flex flex-1 flex-col">
        <AskChat />
      </main>
    </div>
  );
}
