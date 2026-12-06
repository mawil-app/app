import type { Metadata } from "next";
import Link from "next/link";
import { brand, legalSources } from "@mawil/shared";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = { title: `المصادر والمنهجية — ${brand.nameAr}` };

const steps = [
  {
    titleAr: "الجمع",
    bodyAr: "نأخذ النصوص من مصادرها الرسمية أو الموثوقة، ونحفظ لكل مادة رابط مصدرها أو رقم صفحتها في ملف المصدر.",
  },
  {
    titleAr: "التنظيم",
    bodyAr: "نقسّم كل نظام إلى مواد مستقلة، ونربط مواد اللوائح التنفيذية بأنظمتها، ونميّز المواد المعدّلة.",
  },
  {
    titleAr: "البحث",
    bodyAr: "عند السؤال يبحث موئل في النصوص أولاً، ثم يقرأ المواد ذات الصلة، ولا يجيب إلا بما تدل عليه.",
  },
  {
    titleAr: "الاستشهاد",
    bodyAr: "كل حكم في الإجابة يُذكر معه النظام ورقم المادة، وتظهر المواد بجانب الإجابة لتقرأها بنفسك.",
  },
];

export default function SourcesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12">
        <h1 className="font-display text-4xl font-bold text-ink">المصادر والمنهجية</h1>
        <p className="mt-3 max-w-2xl text-lg leading-9 text-ink-soft">
          من أين تأتي النصوص في موئل، وكيف يصل البحث الذكي إلى إجاباته.
        </p>

        <h2 className="mt-12 font-display text-2xl font-semibold text-ink">مصادر النصوص</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {legalSources.map((s) => (
            <div key={s.id} className="flex flex-col rounded-2xl bg-bg-2 p-5 ring-1 ring-ink/5">
              <div className="text-xs text-mauve">السعودية</div>
              <h3 className="mt-1 font-display text-lg font-semibold text-ink">{s.nameAr}</h3>
              <p className="mt-2 flex-1 text-sm leading-7 text-ink-soft">{s.descriptionAr}</p>
              <div className="mt-4 text-sm">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                  زيارة المصدر
                </a>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-7 text-ink-dim">
          عند تكرار النظام في المصدرين نقدّم نص وزارة العدل الرسمي. ونصوص بقية دول مجلس التعاون قيد الإضافة.
        </p>

        <h2 className="mt-14 font-display text-2xl font-semibold text-ink">كيف يعمل البحث الذكي</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2">
          {steps.map((s) => (
            <li key={s.titleAr} className="rounded-2xl border border-ink/8 p-5">
              <h3 className="font-display font-semibold text-brand">{s.titleAr}</h3>
              <p className="mt-1.5 text-sm leading-7 text-ink-soft">{s.bodyAr}</p>
            </li>
          ))}
        </ol>

        <h2 className="mt-14 font-display text-2xl font-semibold text-ink">حدود ما نقدّمه</h2>
        <ul className="mt-5 space-y-3 leading-8 text-ink-soft">
          <li>• النصوص المستخرجة آلياً من ملفات مصوّرة قد تحوي أخطاء يسيرة؛ ونذكر رقم الصفحة ليسهل التحقق.</li>
          <li>• قد يُعدَّل النظام بعد آخر تحديث لدينا؛ فارجع إلى المصدر الرسمي قبل الاعتماد.</li>
          <li>• {brand.disclaimerAr}، وللحالات الخاصة تواصل مع مختص.</li>
        </ul>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/#library" className="rounded-xl bg-brand px-5 py-3 font-semibold text-ivory hover:bg-brand-lo">
            تصفّح المكتبة
          </Link>
          <Link href="/about" className="rounded-xl border border-ink/10 bg-bg-2 px-5 py-3 text-ink-soft hover:text-ink">
            عن موئل
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
