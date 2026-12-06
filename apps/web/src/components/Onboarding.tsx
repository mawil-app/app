"use client";

import { BadgeCheck, ChevronLeft, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { brand, countries } from "@mawil/shared";
import Flag from "./Flag";
import { IconCirculars, IconLaws, IconLawyer, IconRequest, IconFind, IconRulings, IconSearch, IconTile, IconTranslation, IconArbitration } from "./icons/MawilIcons";

// مفتاح الحفظ: يُكتب عند الإكمال أو التخطي، فلا تتكرر الجولة تلقائياً
const KEY = "mawil:tour:v3";

/** يعيد عرض الجولة (من صفحة «عن موئل») */
export const TOUR_EVENT = "mawil:tour";

const steps = [
  { title: "المكتبة القانونية", body: "الأنظمة والتشريعات والأحكام والأبحاث لكل دولة خليجية، مع مصدر كل نص.", try: "اختر دولة" },
  { title: "البحث بالذكاء الاصطناعي", body: "اسأل بلغتك، فيبحث موئل في النصوص ويجيبك مع المواد التي استند إليها.", try: "اضغط على سؤال" },
  { title: "الخدمات المهنية", body: "محامون ومترجمون ومحكّمون ومكاتب تأسيس، تختار بنفسك أو تستقبل عروضهم.", try: "اختر خدمة" },
] as const;

export default function Onboarding() {
  return (
    <Suspense fallback={null}>
      <Tour />
    </Suspense>
  );
}

function Tour() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const startX = useRef<number | null>(null);
  const last = steps.length - 1;

  useEffect(() => {
    let seen = false;
    try {
      seen = Boolean(localStorage.getItem(KEY));
    } catch {}
    // للزائر الجديد: تظهر تلقائياً (عدا صفحات الإدارة والدخول)
    if (!seen && !/^\/(admin|auth|reset-password)/.test(path)) setOpen(true);
    const replay = () => {
      setI(0);
      setOpen(true);
    };
    window.addEventListener(TOUR_EVENT, replay);
    return () => window.removeEventListener(TOUR_EVENT, replay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => {
    try {
      localStorage.setItem(KEY, new Date().toISOString());
    } catch {}
    setOpen(false);
  }, []);

  const next = useCallback(() => (i < last ? setI(i + 1) : close()), [i, last, close]);
  const prev = useCallback(() => setI((v) => Math.max(0, v - 1)), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") next();
      if (e.key === "ArrowRight") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, next, prev, close]);

  if (!open) return null;
  const step = steps[i];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/35 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="جولة في موئل"
        onClick={(e) => e.stopPropagation()}
        className="sheet relative w-full max-w-lg overflow-hidden rounded-t-[2rem] bg-bg-2 shadow-[0_40px_80px_-30px_rgba(30,38,72,0.5)] sm:rounded-[2rem]"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (dx < -50) next();
          if (dx > 50) prev();
        }}
      >
        <div className="flex items-center justify-between px-6 pt-5">
          <span className="font-brand text-sm font-semibold text-ink">جولة في {brand.nameArVocalized}</span>
          <button onClick={close} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-ink-dim transition hover:bg-lav/20 hover:text-ink">
            تخطي
            <X className="size-4" />
          </button>
        </div>

        {/* التجربة التفاعلية لكل خطوة */}
        <div className="mx-5 mt-4 flex h-60 items-center justify-center rounded-3xl bg-gradient-to-b from-ivory to-bg-2 px-4">
          <div key={i} className="fade-up w-full">
            {i === 0 && <LibraryDemo />}
            {i === 1 && <AskDemo />}
            {i === 2 && <ServicesDemo />}
          </div>
        </div>

        <div key={`t${i}`} className="fade-up px-7 pt-5">
          <div className="text-xs font-medium text-mauve">جرّب: {step.try}</div>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">{step.title}</h2>
          <p className="mt-2 leading-7 text-ink-soft">{step.body}</p>
        </div>

        <div className="flex items-center justify-between px-7 pt-6 pb-7">
          <div className="flex gap-2">
            {steps.map((_, k) => (
              <button key={k} onClick={() => setI(k)} aria-label={`الخطوة ${k + 1}`} className={`h-2 rounded-full transition-all ${k === i ? "w-7 bg-brand" : "w-2 bg-lav"}`} />
            ))}
          </div>
          <button onClick={next} className="flex items-center gap-1.5 rounded-2xl bg-brand px-6 py-3 font-semibold text-ivory transition hover:bg-brand-lo active:scale-95">
            {i < last ? "التالي" : "ابدأ"}
            <ChevronLeft className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function LibraryDemo() {
  const [c, setC] = useState<string | null>(null);
  return (
    <div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {countries.map((x) => (
          <button
            key={x.slug}
            onClick={() => setC(x.slug)}
            className={`flex items-center gap-1.5 rounded-full border py-1 ps-1 pe-3 text-xs transition active:scale-95 ${
              c === x.slug ? "border-brand bg-brand text-ivory" : "border-ink/10 bg-bg-2 text-ink-soft"
            }`}
          >
            <Flag slug={x.slug} className="size-5 rounded-full" />
            {x.nameAr}
          </button>
        ))}
      </div>
      {c && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            [IconLaws, "الأنظمة"],
            [IconCirculars, "التعاميم"],
            [IconRulings, "الأحكام"],
          ].map(([Icon, t], k) => (
            <div key={String(t)} style={{ animationDelay: `${k * 80}ms` }} className="pop flex flex-col items-center gap-1.5 rounded-xl bg-bg-2 py-3 ring-1 ring-ink/5">
              <IconTile icon={Icon as typeof IconLaws} size="sm" tone={c === "sa" || k === 0 ? "soft" : "muted"} />
              <span className="text-[11px] text-ink">{String(t)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AskDemo() {
  const [asked, setAsked] = useState(false);
  return (
    <div className="space-y-3">
      {!asked ? (
        <>
          <div className="flex items-center gap-2 rounded-2xl border border-ink/10 bg-bg-2 px-4 py-3 text-sm text-ink-dim">
            <IconSearch className="size-5 text-brand" />
            اسأل عن حكم أو حق أو إجراء…
          </div>
          <button onClick={() => setAsked(true)} className="mx-auto block rounded-full border border-brand/30 bg-bg-2 px-4 py-2 text-sm text-brand transition hover:bg-lav/20">
            كم مدة الإجازة السنوية للعامل؟
          </button>
        </>
      ) : (
        <div className="fade-up rounded-2xl bg-bg-2 p-4 text-sm leading-7 text-ink ring-1 ring-ink/5">
          يستحق العامل إجازة سنوية لا تقل عن <b>واحد وعشرين يوماً</b>
          <span className="mx-1 rounded bg-lav/30 px-1.5 text-[11px] font-semibold text-brand">1</span>، وتزاد إلى ثلاثين يوماً بعد خمس سنوات
          <span className="mx-1 rounded bg-lav/30 px-1.5 text-[11px] font-semibold text-brand">1</span>.
          <div className="mt-2 text-[11px] text-ink-dim">١. نظام العمل — المادة (109) · المصدر: وزارة العدل</div>
        </div>
      )}
    </div>
  );
}

function ServicesDemo() {
  const [s, setS] = useState<number | null>(null);
  const list = [
    [IconLawyer, "المحاماة"],
    [IconTranslation, "الترجمة"],
    [IconArbitration, "التحكيم"],
  ] as const;
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {list.map(([Icon, t], k) => (
          <button
            key={t}
            onClick={() => setS(k)}
            className={`flex flex-col items-center gap-2 rounded-2xl border py-3 transition active:scale-95 ${
              s === k ? "border-brand bg-brand text-ivory" : "border-ink/8 bg-bg-2 text-ink"
            }`}
          >
            <IconTile icon={Icon} size="sm" tone={s === k ? "solid" : "soft"} />
            <span className="text-xs font-semibold">{t}</span>
          </button>
        ))}
      </div>
      {s !== null && (
        <div className="pop mt-3 grid grid-cols-2 gap-2 text-xs">
          <span className="flex items-center gap-2 rounded-xl bg-bg-2 px-3 py-2.5 text-ink ring-1 ring-ink/5">
            <IconFind className="size-5 text-brand" /> ابحث عن مختص
          </span>
          <span className="flex items-center gap-2 rounded-xl bg-bg-2 px-3 py-2.5 text-ink ring-1 ring-ink/5">
            <IconRequest className="size-5 text-brand" /> اطلب خدمة
          </span>
          <span className="col-span-2 flex items-center justify-center gap-1 text-[11px] text-ink-dim">
            <BadgeCheck className="size-3.5 text-brand" /> مختصون يُتحقق من تراخيصهم قبل اعتمادهم
          </span>
        </div>
      )}
    </div>
  );
}
