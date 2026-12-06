import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import AccountForm from "@/components/AccountForm";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { IconArbitration, IconLawyer, IconTranslation } from "@/components/icons/MawilIcons";

export const metadata: Metadata = { title: `انضم كمختص — ${brand.nameAr}` };

const perks = [
  { icon: IconLawyer, title: "ملف مهني موثّق", body: "يعرض تخصصك وخبرتك وترخيصك لمن يبحث عن مختص." },
  { icon: IconTranslation, title: "طلبات تناسبك", body: "تصلك طلبات الخدمة حسب تخصصك ومدينتك، وتقدّم عرضك." },
  { icon: IconArbitration, title: "أدوات موئل", body: "البحث الذكي في الأنظمة والمكتبة متاحان لك في عملك." },
];

export default function JoinPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-12 px-5 py-12 lg:grid-cols-2 lg:items-start">
        <div>
          <span className="text-sm font-medium text-mauve">{brand.taglineArLight}</span>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-ink">انضم إلى موئل كمختص</h1>
          <p className="mt-4 text-lg leading-8 text-ink-soft">
            محامون ومترجمون ومحكّمون ومكاتب تأسيس في دول مجلس التعاون، في مكان واحد يصل إليه من يحتاجكم.
          </p>
          <ul className="mt-8 space-y-4">
            {perks.map((p) => (
              <li key={p.title} className="flex gap-4 rounded-2xl bg-bg-2 p-4 ring-1 ring-ink/5">
                <p.icon className="size-10 shrink-0 text-brand" />
                <div>
                  <div className="font-semibold text-ink">{p.title}</div>
                  <div className="mt-1 text-sm leading-6 text-ink-soft">{p.body}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-bg-2 p-6 ring-1 ring-ink/5 sm:p-8">
          <AccountForm kind="signup" initialType="professional" />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
