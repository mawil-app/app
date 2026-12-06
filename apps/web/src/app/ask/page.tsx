import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Logo from "@/components/Logo";
import AskChat from "./AskChat";

export const metadata: Metadata = {
  title: `${brand.agentNameAr} — ${brand.nameAr}`,
  description: "اسأل عن نظام العمل ونظام الشركات، ويجيبك موئل من نصوص المواد مع الاستشهاد بها.",
};

export default function AskPage() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="aurora absolute -top-1/3 right-[-10%] h-[60vh] w-[60vw] rounded-full bg-emerald-deep/35 blur-[140px]" />
        <div className="aurora absolute bottom-0 left-[-15%] h-[50vh] w-[45vw] rounded-full bg-gold/10 blur-[160px] [animation-delay:-7s]" />
        <div className="grid-lines absolute inset-0" />
      </div>
      <header className="sticky top-0 z-40 px-4 pt-4">
        <nav className="glass mx-auto flex max-w-3xl items-center justify-between rounded-2xl px-4 py-3">
          <a href="/" className="flex items-center gap-3">
            <Logo className="size-8" />
            <span className="font-display text-xl font-bold text-gold-gradient">{brand.nameAr}</span>
          </a>
          <span className="rounded-full border border-gold/30 px-3 py-1 text-xs text-gold-hi">
            نظام العمل · نظام الشركات
          </span>
        </nav>
      </header>
      <main className="relative z-10 flex flex-1 flex-col">
        <AskChat />
      </main>
    </div>
  );
}
