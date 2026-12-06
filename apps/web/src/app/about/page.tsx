import type { Metadata } from "next";
import Link from "next/link";
import { brand, onboardingSlides } from "@mawil/shared";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import TourButton from "@/components/TourButton";
import { IconLaws, IconSearch, IconTribunal } from "@/components/icons/MawilIcons";

export const metadata: Metadata = { title: `عن موئل — ${brand.nameAr}` };

const icons = [IconSearch, IconLaws, IconTribunal];

const principles = [
  { titleAr: "النص أولاً", bodyAr: "كل إجابة تستند إلى نص نظامي، وتذكر النظام ورقم المادة، وتفتح المادة بضغطة." },
  { titleAr: "الوضوح قبل الكثرة", bodyAr: "نعرض ما تحتاجه في لحظته، ونترك التفاصيل لمن يطلبها." },
  { titleAr: "الإنسان حين يلزم", bodyAr: "البحث يدلّك، والمختص يتولى ما يحتاج إلى رأي مهني وتمثيل." },
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <Logo className="h-16 w-20 shrink-0" />
          <div>
            <h1 className="font-display text-4xl font-bold text-ink">عن {brand.nameArVocalized}</h1>
            <p className="mt-2 text-lg text-ink-soft">{brand.taglineArLight}</p>
          </div>
        </div>

        <div className="mt-10 max-w-3xl space-y-5 text-lg leading-9 text-ink-soft">
          <p>
            <strong className="font-semibold text-ink">«المَوْئِل»</strong> في اللغة هو المرجع الذي يُلجأ إليه. ومن هنا
            جاءت فكرتنا: منصة قانونية يرجع إليها الفرد والمختص والمنشأة، فيجد فيها النص النظامي، والجواب المستند إليه،
            والمختص الذي يُستعان به.
          </p>
          <p>
            نبدأ بدول مجلس التعاون الخليجي، والمملكة العربية السعودية أولاً، ونبني موئل ليتّسع لاحقاً لأنظمة دول أخرى.
          </p>
        </div>

        <h2 className="mt-14 font-display text-2xl font-semibold text-ink">ماذا تجد في موئل</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {onboardingSlides.map((s, i) => {
            const Icon = icons[i];
            return (
              <div key={s.titleAr} className="rounded-2xl bg-bg-2 p-5 ring-1 ring-ink/5">
                <Icon className="size-10 text-brand" />
                <h3 className="mt-4 font-display text-lg font-semibold text-ink">{s.titleAr}</h3>
                <p className="mt-1.5 text-sm leading-7 text-ink-soft">{s.bodyAr}</p>
              </div>
            );
          })}
        </div>

        <h2 className="mt-14 font-display text-2xl font-semibold text-ink">ما نلتزم به</h2>
        <ul className="mt-5 divide-y divide-ink/[0.07] border-y border-ink/[0.07]">
          {principles.map((p) => (
            <li key={p.titleAr} className="grid gap-1 py-5 sm:grid-cols-[180px_1fr] sm:gap-6">
              <span className="font-display font-semibold text-ink">{p.titleAr}</span>
              <span className="leading-8 text-ink-soft">{p.bodyAr}</span>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm leading-7 text-ink-dim">
          تفاصيل مصادر النصوص وطريقة عمل البحث الذكي في صفحة{" "}
          <Link href="/sources" className="text-brand underline underline-offset-4">
            المصادر والمنهجية
          </Link>
          . {brand.disclaimerAr}
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <TourButton className="rounded-xl bg-brand px-5 py-3 font-semibold text-ivory transition hover:bg-brand-lo active:scale-95" />
          <Link href="/" className="rounded-xl border border-ink/10 bg-bg-2 px-5 py-3 text-ink-soft hover:text-ink">
            ابدأ البحث
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
