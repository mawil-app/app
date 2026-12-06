import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@mawil/shared";

export const metadata: Metadata = { title: `سياسة الخصوصية — ${brand.nameAr}` };

/** سياسة الخصوصية (مطلوبة لنشر التطبيق في المتاجر) */
export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-16 leading-8 text-ink-soft">
      <Link href="/" className="text-sm text-gold hover:text-gold-hi">← {brand.nameAr}</Link>
      <h1 className="mt-6 font-display text-4xl font-bold text-gold-gradient">سياسة الخصوصية</h1>
      <p className="mt-2 text-sm text-ink-dim">آخر تحديث: ديسمبر 2026</p>

      <section className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-bold text-ink">ما الذي نجمعه</h2>
        <p>
          لا يتطلب {brand.nameAr} إنشاء حساب في نسخته الحالية، ولا نجمع اسمك أو رقمك أو موقعك. عند استخدام «{brand.agentNameAr}» يُرسل نص سؤالك
          والمحادثة الجارية إلى خوادمنا لنبحث في نصوص الأنظمة ونصوغ الجواب.
        </p>
        <h2 className="font-display text-2xl font-bold text-ink">كيف نعالج الأسئلة</h2>
        <p>
          نستعين بمزوّد ذكاء اصطناعي (Anthropic) لصياغة الأجوبة من نصوص الأنظمة. تُرسل إليه الأسئلة لهذا الغرض فقط، ولا نبيع بياناتك ولا نستخدمها
          للإعلانات. ننصحك بعدم كتابة معلومات شخصية حساسة في أسئلتك.
        </p>
        <h2 className="font-display text-2xl font-bold text-ink">الاحتفاظ بالبيانات</h2>
        <p>لا نحفظ سجل محادثاتك في حساب، وتُمسح المحادثة من التطبيق عند إغلاقه.</p>
        <h2 className="font-display text-2xl font-bold text-ink">طبيعة المعلومات</h2>
        <p>{brand.disclaimerAr}</p>
        <h2 className="font-display text-2xl font-bold text-ink">التواصل</h2>
        <p>
          لأي استفسار عن الخصوصية: <a className="text-gold-hi" href="mailto:support@mawil-app.com">support@mawil-app.com</a>
        </p>
      </section>
    </main>
  );
}
