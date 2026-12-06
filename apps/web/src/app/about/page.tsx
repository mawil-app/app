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

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <Logo className="h-16 w-20 shrink-0" />
          <div>
            <h1 className="font-display text-4xl font-bold text-ink">عن موئل</h1>
            <p className="mt-2 text-lg text-ink-soft">{brand.taglineArLight}</p>
          </div>
        </div>

        <p className="mt-8 max-w-3xl text-lg leading-9 text-ink-soft">
          «الموئل» في اللغة هو الملجأ والمرجع. ونحن نبني موئلاً قانونياً لدول مجلس التعاون: مكتبة للأنظمة والتشريعات
          يُرجع إليها، وبحثاً ذكياً يستند إلى النصوص ويدلّك على مصادرها، ومختصين تستعين بهم حين تحتاج.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {onboardingSlides.map((s, i) => {
            const Icon = icons[i];
            return (
              <div key={s.titleAr} className="rounded-2xl bg-bg-2 p-5 ring-1 ring-ink/5">
                <Icon className="size-10 text-brand" />
                <h2 className="mt-4 font-display text-lg font-semibold text-ink">{s.titleAr}</h2>
                <p className="mt-1.5 text-sm leading-7 text-ink-soft">{s.bodyAr}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-3xl bg-ivory p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-ink">من أين تأتي النصوص؟</h2>
          <p className="mt-2 leading-8 text-ink-soft">
            نصوص الأنظمة السعودية مأخوذة من البوابة القانونية لوزارة العدل، ومن إصدارات الجمعية العلمية القضائية السعودية
            (قضاء). كل جواب في البحث الذكي يذكر النظام ورقم المادة، وتستطيع فتح نص المادة والرجوع إلى مصدرها. والمعلومات
            المقدمة عامة وليست استشارة قانونية.
          </p>
        </div>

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
