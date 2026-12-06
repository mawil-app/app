"use client";

import { ArrowLeft, BadgeCheck, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { brand, countries } from "@mawil/shared";
import Flag from "@/components/Flag";
import Logo from "@/components/Logo";
import TourButton from "@/components/TourButton";
import { IconLaws, IconLawyer, IconSearch, IconTile } from "@/components/icons/MawilIcons";

const axes = [
  {
    id: "infer",
    verb: "تستدلّ",
    icon: IconLaws,
    body: "تصل إلى النصوص والتشريعات والأحكام من مصادرها، وتستكشف ما يرتبط بها.",
    href: "/#library",
    cta: "افتح المكتبة",
  },
  {
    id: "explore",
    verb: "تستكشف",
    icon: IconSearch,
    body: "تطرح تساؤلاتك، وتبحث وتحلل وتربط المعلومات باستخدام الذكاء الاصطناعي.",
    href: "/ask",
    cta: "جرّب البحث الذكي",
  },
  {
    id: "assist",
    verb: "تستعين",
    icon: IconLawyer,
    body: "تصل إلى الخبرات القانونية والمختصين عندما تحتاج إليهم.",
    href: "/#services",
    cta: "تصفّح الخدمات",
  },
] as const;

const method = [
  ["من أين تأتي النصوص؟", "من مصادرها الرسمية كالبوابة القانونية لوزارة العدل، ومن مصادر علمية موثوقة. يظهر مصدر كل نظام في صفحته، مع رابط المصدر الأصلي وتاريخ آخر تحقق."],
  ["كيف يجيب البحث الذكي؟", "يبحث في نصوص المكتبة أولاً، ثم يقرأ المواد ذات الصلة، ويبني جوابه عليها مع ذكر النظام ورقم المادة بجانب الجواب. النص المنقول حرفياً يظهر مميزاً عن التحليل."],
  ["ما حدود الذكاء الاصطناعي؟", "قد يخطئ أو يُغفل تفصيلاً. وإذا لم تكفِ المصادر المتاحة يصرّح بذلك ولا يختلق نصاً أو حكماً. والمعلومات عامة وليست استشارة؛ والاستشارة المهنية يقدمها المختصون."],
  ["ماذا عن خصوصيتي؟", "محادثاتك ومستنداتك خاصة بك. لا يطّلع عليها أي مختص إلا بموافقتك وبما تختار مشاركته، وتستطيع حذف سجلك متى شئت."],
] as const;

export default function AboutExperience({ sample }: { sample: { label: string; title: string; text: string } }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  // المحور النشط يتبع التمرير
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div>
      {/* البداية */}
      <section className="fade-up flex min-h-[62vh] flex-col items-center justify-center py-10 text-center">
        <Logo className="h-14 w-16" />
        <h1 className="mt-5 font-brand text-6xl font-semibold text-ink sm:text-7xl">{brand.nameArVocalized}</h1>
        <p className="mt-3 text-lg text-ink-soft">{brand.taglineArLight}.</p>
        <p className="mt-10 font-display text-2xl font-semibold text-ink sm:text-3xl">للمعرفة مرجع، وللخبرة موئل.</p>
        <p className="mt-3 max-w-md leading-8 text-ink-soft">مساحة واحدة تجمع النص القانوني والبحث الذكي والخبرة المهنية.</p>
        <a href="#axes" aria-label="تابع" className="mt-10 animate-bounce text-ink-dim hover:text-brand">
          <ChevronDown className="size-6" />
        </a>
      </section>

      {/* المحاور الثلاثة */}
      <section id="axes" className="scroll-mt-20 py-10 lg:grid lg:grid-cols-2 lg:gap-14">
        <div>
          {axes.map((a, i) => (
            <div
              key={a.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-i={i}
              className="flex min-h-[60vh] flex-col justify-center py-8 lg:min-h-[70vh]"
            >
              <button onClick={() => setActive(i)} className="flex items-center gap-4 text-start">
                <span className={`transition duration-500 ${active === i ? "scale-100 opacity-100" : "scale-90 opacity-50"}`}>
                  <IconTile icon={a.icon} size="lg" tone={active === i ? "solid" : "soft"} className={active === i ? "!bg-brand" : ""} />
                </span>
                <span className={`font-display text-4xl font-bold transition duration-500 sm:text-5xl ${active === i ? "text-ink" : "text-ink/25"}`}>
                  {a.verb}
                </span>
              </button>
              <p className={`mt-5 max-w-md text-lg leading-9 transition duration-500 ${active === i ? "text-ink-soft" : "text-ink-soft/40"}`}>{a.body}</p>
              <Link href={a.href} className="group mt-5 flex w-fit items-center gap-1.5 text-sm font-semibold text-brand">
                {a.cta}
                <ArrowLeft className="size-4 transition group-hover:-translate-x-1" />
              </Link>
              {/* على الجوال يظهر العرض بعد كل محور */}
              <div className="mt-8 lg:hidden">
                <Demo i={i} sample={sample} />
              </div>
            </div>
          ))}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-[20vh]">
            <div className="mb-4 flex gap-2">
              {axes.map((a, i) => (
                <span key={a.id} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-brand" : "bg-ink/10"}`} />
              ))}
            </div>
            <div key={active} className="fade-up">
              <Demo i={active} sample={sample} />
            </div>
          </div>
        </div>
      </section>

      {/* النطاق الجغرافي */}
      <section className="py-20 text-center">
        <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">من الخليج، إلى آفاق أوسع.</h2>
        <p className="mx-auto mt-3 max-w-lg leading-8 text-ink-soft">
          نبدأ بدول مجلس التعاون الخليجي، والمملكة العربية السعودية أولاً، ونبني موئل ليتّسع لأنظمة دول أخرى.
        </p>
        <Geography />
      </section>

      {/* المنهجية والحدود */}
      <section className="mx-auto max-w-3xl py-10">
        <h2 className="font-display text-2xl font-semibold text-ink">بشفافية: كيف نعمل</h2>
        <div className="mt-5 divide-y divide-ink/[0.07] border-y border-ink/[0.07]">
          {method.map(([q, a], i) => (
            <details key={q} className="group py-4" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-ink">
                {q}
                <ChevronDown className="size-4 text-ink-dim transition group-open:rotate-180" />
              </summary>
              <p className="mt-2 leading-8 text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="py-12 text-center">
        <p className="text-ink-soft">أول مرة في موئل؟</p>
        <div className="mt-4 flex justify-center gap-3">
          <TourButton className="rounded-xl bg-brand px-5 py-3 font-semibold text-ivory transition hover:bg-brand-lo active:scale-95" />
          <Link href="/signup" className="rounded-xl border border-ink/10 bg-bg-2 px-5 py-3 text-ink-soft hover:text-ink">
            أنشئ حساباً
          </Link>
        </div>
      </section>
    </div>
  );
}

/** عرض حيّ مصغّر لكل محور */
function Demo({ i, sample }: { i: number; sample: { label: string; title: string; text: string } }) {
  if (i === 0)
    return (
      <div className="rounded-3xl border border-ink/8 bg-bg-2 p-6 shadow-[0_30px_60px_-40px_rgba(20,26,56,0.5)]">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-brand">{sample.label}</span>
          <span className="rounded-full bg-brand/10 px-2 py-0.5 text-brand">مصدر رسمي</span>
        </div>
        {sample.title && <div className="mt-1 text-sm text-ink-soft">{sample.title}</div>}
        <p className="mt-4 leading-8 text-ink">{sample.text}…</p>
        <div className="mt-5 border-t border-ink/[0.06] pt-4">
          <div className="text-xs text-ink-dim">مرتبط بـ</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {["اللائحة التنفيذية", "مادة الأجر", "أحكام قضائية (قريباً)"].map((t, k) => (
              <span key={t} style={{ animationDelay: `${200 + k * 150}ms` }} className="pop rounded-lg bg-ivory px-3 py-1.5 text-xs text-ink-soft">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  if (i === 1) return <TypingDemo />;
  return (
    <div className="space-y-3">
      {[
        { n: "مكتب محاماة", s: "عمالي · تجاري", c: "الرياض" },
        { n: "مترجم قانوني معتمد", s: "عقود · أحكام", c: "جدة" },
      ].map((p, k) => (
        <div key={p.n} style={{ animationDelay: `${k * 150}ms` }} className="fade-up flex items-center gap-4 rounded-2xl border border-ink/8 bg-bg-2 p-4">
          <IconTile icon={IconLawyer} />
          <div className="flex-1">
            <div className="flex items-center gap-1.5 font-semibold text-ink">
              {p.n}
              <BadgeCheck className="size-4 text-brand" />
            </div>
            <div className="text-xs text-ink-soft">
              {p.s} · {p.c}
            </div>
          </div>
          <span className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-ivory">تواصل</span>
        </div>
      ))}
      <div className="rounded-2xl bg-ivory p-4 text-sm text-ink-soft">أو صف احتياجك، واستقبل عروض المختصين المؤهلين وقارن بينها.</div>
    </div>
  );
}

function TypingDemo() {
  const q = "متى يستحق العامل مكافأة نهاية الخدمة؟";
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= q.length) return;
    const t = setTimeout(() => setN(n + 1), 45);
    return () => clearTimeout(t);
  }, [n]);
  const done = n >= q.length;
  return (
    <div className="rounded-3xl border border-ink/8 bg-bg-2 p-5 shadow-[0_30px_60px_-40px_rgba(20,26,56,0.5)]">
      <div className="rounded-2xl border border-brand/30 px-4 py-3 text-ink ring-4 ring-lav/20">
        {q.slice(0, n)}
        <span className="ms-0.5 inline-block h-5 w-px translate-y-1 animate-pulse bg-brand" />
      </div>
      {done && (
        <div className="fade-up mt-5 space-y-2.5">
          <div className="h-3 w-11/12 rounded bg-ink/[0.07]" />
          <div className="h-3 w-4/5 rounded bg-ink/[0.07]" />
          <div className="h-3 w-2/3 rounded bg-ink/[0.07]" />
          <div className="flex gap-2 pt-2">
            {["نظام العمل — المادة (84)", "المادة (85)"].map((c) => (
              <span key={c} className="pop rounded-md bg-lav/30 px-2 py-1 text-[11px] font-semibold text-brand">
                {c}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Geography() {
  const [lit, setLit] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let k = 0;
      const t = setInterval(() => {
        k += 1;
        setLit(k);
        if (k > countries.length) clearInterval(t);
      }, 160);
    });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-3">
      {countries.map((c, k) => (
        <div
          key={c.slug}
          className={`flex items-center gap-2 rounded-full border py-1.5 ps-1.5 pe-4 text-sm transition duration-500 ${
            k < lit ? "border-ink/10 bg-bg-2 opacity-100" : "translate-y-2 border-transparent opacity-0"
          }`}
        >
          <Flag slug={c.slug} className="size-7 rounded-full" />
          <span className="text-ink">{c.nameAr}</span>
          <span className={`text-[11px] ${c.libraryReady ? "text-emerald-700" : "text-ink-dim"}`}>{c.libraryReady ? "متاح الآن" : "قيد الإضافة"}</span>
        </div>
      ))}
      <div
        className={`rounded-full border border-dashed border-ink/20 px-4 py-2.5 text-sm text-ink-dim transition duration-500 ${
          lit > countries.length ? "opacity-100" : "opacity-0"
        }`}
      >
        + دول أخرى لاحقاً
      </div>
    </div>
  );
}
