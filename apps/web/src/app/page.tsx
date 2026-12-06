import {
  ArrowLeft,
  BookOpen,
  Building2,
  FileText,
  Gavel,
  Languages,
  MessagesSquare,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { CSSProperties } from "react";
import { brand, services, type ProviderKind } from "@mawil/shared";
import HeroCanvas from "@/components/HeroCanvas";
import Logo from "@/components/Logo";
import Reveal from "@/components/Reveal";
import TiltCard from "@/components/TiltCard";

const serviceIcons: Record<ProviderKind, typeof Scale> = {
  translator: Languages,
  arbitrator: Scale,
  formation: Building2,
  lawyer: Gavel,
};

const sampleQuestions = [
  "كيف أؤسس شركة ذات مسؤولية محدودة؟",
  "كم مدة الإجازة السنوية للعامل؟",
  "ما حقوقي عند انتهاء عقد العمل؟",
];

const countries = [
  { name: "السعودية", live: true },
  { name: "الإمارات", live: false },
  { name: "قطر", live: false },
  { name: "البحرين", live: false },
  { name: "عُمان", live: false },
  { name: "الكويت", live: false },
];

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col">
      <Backdrop />
      <Nav />

      <main className="relative z-10 flex-1">
        <Hero />
        <Evidence />
        <Helpers />
        <Steps />
        <Countries />
        <FinalCta />
      </main>

      <Footer />
    </div>
  );
}

/* ───────────── الخلفية ───────────── */

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="aurora absolute -top-1/4 right-[-10%] h-[70vh] w-[70vw] rounded-full bg-emerald-deep/40 blur-[140px]" />
      <div className="aurora absolute top-1/3 left-[-15%] h-[60vh] w-[50vw] rounded-full bg-gold/10 blur-[160px] [animation-delay:-7s]" />
      <div className="grid-lines absolute inset-0" />
    </div>
  );
}

/* ───────────── الشريط العلوي ───────────── */

function Nav() {
  return (
    <header className="sticky top-0 z-40 px-4 pt-4">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-3 sm:px-6">
        <a href="#" className="flex items-center gap-3">
          <Logo />
          <span className="font-display text-2xl font-bold text-gold-gradient">{brand.nameAr}</span>
        </a>
        <div className="hidden items-center gap-8 text-sm text-ink-soft md:flex">
          <a href="#evidence" className="transition hover:text-gold-hi">الأنظمة</a>
          <a href="/ask" className="transition hover:text-gold-hi">{brand.agentNameAr}</a>
          <a href="#helpers" className="transition hover:text-gold-hi">الخدمات</a>
          <a href="#steps" className="transition hover:text-gold-hi">كيف يعمل</a>
        </div>
        <a
          href="/ask"
          className="rounded-xl bg-gradient-to-l from-gold-hi via-gold to-gold-lo px-4 py-2 text-sm font-semibold text-bg shadow-[0_8px_30px_-8px_rgba(217,178,106,0.7)] transition hover:brightness-110"
        >
          {brand.agentNameAr}
        </a>
      </nav>
    </header>
  );
}

/* ───────────── الواجهة الرئيسية ───────────── */

function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-6 pt-10 pb-16 lg:grid-cols-2 lg:pt-16 lg:pb-24">
      <div className="min-w-0 text-center lg:text-start">
        <Reveal>
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-gold-hi sm:text-sm">
            <Sparkles className="size-4" />
            أنظمة الخليج والذكاء الاصطناعي في مكان واحد
          </span>
        </Reveal>

        <Reveal delay={0.1}>
          <h1 className="mt-6 font-display text-7xl leading-[1.15] font-extrabold text-gold-gradient sm:text-8xl lg:text-9xl">
            {brand.nameArVocalized}
          </h1>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-4 font-display text-2xl leading-relaxed font-light text-ink sm:text-3xl">
            {brand.taglineAr}
          </p>
          <p className="mt-3 text-sm tracking-wide text-ink-dim" dir="ltr">
            {brand.nameEn.toUpperCase()} — {brand.taglineEn}
          </p>
        </Reveal>

        <Reveal delay={0.3}>
          <form action="/ask" className="gold-border glass mx-auto mt-10 flex max-w-xl items-center gap-2 rounded-2xl p-2 lg:mx-0">
            <Search className="ms-3 size-5 shrink-0 text-gold" />
            <input
              type="search"
              name="q"
              required
              placeholder="اسأل عن أي نظام سعودي…"
              className="min-w-0 flex-1 bg-transparent px-2 py-3 text-base text-ink placeholder:text-ink-dim focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-l from-gold-hi via-gold to-gold-lo px-5 py-3 text-sm font-semibold text-bg transition hover:brightness-110"
            >
              {brand.agentNameAr}
            </button>
          </form>
          <div className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
            {sampleQuestions.map((q) => (
              <a
                key={q}
                href={`/ask?q=${encodeURIComponent(q)}`}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-ink-soft transition hover:border-gold/40 hover:text-ink"
              >
                {q}
              </a>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="relative order-first h-[340px] sm:h-[440px] lg:order-none lg:h-[560px]">
        <div className="absolute inset-0 rounded-full bg-gold/10 blur-[100px]" />
        <HeroCanvas />
        {HERO_LAWS.map(([label, pos], i) => (
          <FloatingChip
            key={label}
            className={pos}
            style={{ animationDelay: `${-i * 1.3}s` }}
            icon={[BookOpen, Scale, FileText][i % 3]}
            label={label}
          />
        ))}
      </div>
    </section>
  );
}

const HERO_LAWS: [string, string][] = [
  ["نظام العمل", "top-[1%] right-[34%]"],
  ["نظام الشركات", "top-[9%] left-[3%]"],
  ["نظام التحكيم", "top-[15%] right-[1%]"],
  ["نظام المعاملات المدنية", "top-[29%] left-[0%]"],
  ["نظام الإثبات", "top-[39%] right-[-1%]"],
  ["نظام الأحوال الشخصية", "top-[51%] left-[5%]"],
  ["نظام الإفلاس", "bottom-[31%] right-[5%]"],
  ["نظام المحاماة", "bottom-[19%] left-[1%]"],
  ["نظام التنفيذ", "bottom-[11%] right-[24%]"],
  ["نظام ضريبة القيمة المضافة", "bottom-[1%] left-[22%]"],
];

function FloatingChip({
  className,
  style,
  icon: Icon,
  label,
}: {
  className: string;
  style?: CSSProperties;
  icon: typeof Scale;
  label: string;
}) {
  return (
    <div
      style={style}
      className={`glass absolute z-10 hidden items-center bg-black/45 backdrop-blur-md gap-2 rounded-xl px-3 py-2 text-xs text-ink sm:flex animate-[aurora_9s_ease-in-out_infinite] ${className}`}
    >
      <Icon className="size-4 text-gold" />
      {label}
    </div>
  );
}

/* ───────────── لِمَا يُستدَلُّ به ───────────── */

function SectionHead({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center">
      <span className="text-sm font-medium tracking-widest text-gold">{eyebrow}</span>
      <h2 className="mt-3 font-display text-4xl font-bold text-ink sm:text-5xl">{title}</h2>
      <p className="mt-4 text-lg leading-8 text-ink-soft">{body}</p>
    </Reveal>
  );
}

function Evidence() {
  return (
    <section id="evidence" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20">
      <SectionHead
        eyebrow="الأنظمة والأدلة"
        title="لِمَا يُستدَلُّ به"
        body="كل جواب مبني على نص نظامي، مع اسم النظام ورقم المادة. لا تخمين، ولا كلام بلا دليل."
      />

      <div className="grid gap-5 lg:grid-cols-3 lg:grid-rows-2">
        {/* عرض اسأل موئل */}
        <Reveal className="lg:col-span-2 lg:row-span-2">
          <TiltCard className="gold-border p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold-hi to-gold-lo">
                  <Sparkles className="size-5 text-bg" />
                </div>
                <div>
                  <div className="font-display text-lg font-semibold">{brand.agentNameAr}</div>
                  <div className="text-xs text-ink-dim">مثال توضيحي لطريقة العرض</div>
                </div>
              </div>
              <span className="rounded-full bg-emerald/15 px-3 py-1 text-xs text-emerald">يستشهد بالمواد</span>
            </div>

            <div className="mt-8 space-y-4">
              <div className="ms-auto max-w-[85%] rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.06] px-4 py-3 text-sm leading-7">
                أبغى أأسس شركة مع شريك أجنبي، وش أحتاج؟
              </div>
              <div className="max-w-[92%] rounded-2xl rounded-tr-sm border border-gold/20 bg-gradient-to-br from-gold/[0.10] to-transparent px-4 py-4 text-sm leading-7 text-ink">
                <p>
                  دخول شريك أجنبي يتطلب أولاً الحصول على ترخيص استثمار وفق نظام الاستثمار، ثم يُوثَّق عقد
                  التأسيس ويُقيَّد في السجل التجاري وفق نظام الشركات.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Citation label="نظام الاستثمار" />
                  <Citation label="نظام الشركات" />
                  <Citation label="نظام السجل التجاري" />
                </div>
                <div className="shimmer mt-4 h-px w-full" />
                <p className="mt-3 text-xs text-ink-dim">
                  تحتاج من ينفّذها لك؟ مكاتب تأسيس معتمدة متاحة في موئل.
                </p>
              </div>
            </div>
          </TiltCard>
        </Reveal>

        <Reveal delay={0.1}>
          <FeatureCard
            icon={BookOpen}
            title="مكتبة الأنظمة"
            body="تصفّح الأنظمة واللوائح مادةً مادة، مع حالة كل مادة ورابط المصدر الرسمي."
          />
        </Reveal>
        <Reveal delay={0.2}>
          <FeatureCard
            icon={Languages}
            title="عربي وإنجليزي"
            body="النص النظامي باللغتين جنباً إلى جنب حين تتوفر الترجمة الرسمية."
          />
        </Reveal>
      </div>
    </section>
  );
}

function Citation({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-bg/60 px-2.5 py-1 text-xs text-gold-hi">
      <FileText className="size-3.5" />
      {label}
    </span>
  );
}

function FeatureCard({ icon: Icon, title, body }: { icon: typeof Scale; title: string; body: string }) {
  return (
    <TiltCard className="p-6">
      <IconBadge icon={Icon} />
      <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-2 leading-7 text-ink-soft">{body}</p>
    </TiltCard>
  );
}

function IconBadge({ icon: Icon, large }: { icon: typeof Scale; large?: boolean }) {
  return (
    <div
      className={`relative flex items-center justify-center rounded-2xl border border-gold/25 bg-gradient-to-br from-gold/20 via-gold/5 to-transparent shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_12px_30px_-12px_rgba(217,178,106,0.5)] ${large ? "size-16" : "size-12"}`}
    >
      <Icon className={`${large ? "size-7" : "size-6"} text-gold-hi`} strokeWidth={1.6} />
    </div>
  );
}

/* ───────────── ولِمَن يُستعانُ به ───────────── */

function Helpers() {
  const featured = services.filter((s) => s.featured);
  const lawyer = services.find((s) => s.kind === "lawyer");

  return (
    <section id="helpers" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20">
      <SectionHead
        eyebrow="مقدمو خدمات موثّقون"
        title="ولِمَن يُستعانُ به"
        body="الخدمات الأكثر طلباً بين دول الخليج، من مكاتب ومختصين نتحقق من تراخيصهم قبل ظهورهم."
      />

      <div className="grid gap-5 md:grid-cols-3">
        {featured.map((s, i) => {
          const Icon = serviceIcons[s.kind];
          return (
            <Reveal key={s.kind} delay={i * 0.1}>
              <TiltCard className="gold-border p-7">
                <div className="flex items-start justify-between">
                  <IconBadge icon={Icon} large />
                  <span className="font-display text-5xl font-extrabold text-white/[0.05]">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold">{s.titleAr}</h3>
                <p className="mt-3 leading-7 text-ink-soft">{s.descriptionAr}</p>
                <div className="mt-6 flex items-center gap-2 text-sm text-gold transition group-hover:gap-3">
                  قريباً
                  <ArrowLeft className="size-4" />
                </div>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>

      {lawyer && (
        <Reveal delay={0.2} className="mt-5">
          <TiltCard className="p-7">
            <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-start">
              <IconBadge icon={serviceIcons.lawyer} large />
              <div className="flex-1">
                <h3 className="font-display text-2xl font-bold">{lawyer.titleAr}</h3>
                <p className="mt-2 leading-7 text-ink-soft">{lawyer.descriptionAr}</p>
              </div>
              <div className="flex gap-3 text-ink-soft">
                <Pill icon={MessagesSquare} label="محادثة" />
                <Pill icon={ShieldCheck} label="رخص موثّقة" />
              </div>
            </div>
          </TiltCard>
        </Reveal>
      )}
    </section>
  );
}

function Pill({ icon: Icon, label }: { icon: typeof Scale; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs">
      <Icon className="size-4 text-gold" />
      {label}
    </span>
  );
}

/* ───────────── كيف يعمل ───────────── */

function Steps() {
  const steps = [
    { title: "اسأل", body: "اكتب سؤالك بكلامك العادي، عن أي نظام سعودي." },
    { title: "استدلّ", body: "يجيبك موئل من نص النظام، مع رقم المادة ورابطها." },
    { title: "استعن", body: "تحتاج تنفيذاً؟ اطلب مترجماً أو محكّماً أو مكتب تأسيس أو محامياً." },
  ];

  return (
    <section id="steps" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20">
      <SectionHead eyebrow="كيف يعمل" title="ثلاث خطوات" body="من السؤال إلى الدليل، ومن الدليل إلى من ينفّذ." />
      <div className="relative grid gap-5 md:grid-cols-3">
        <div className="absolute top-10 right-[16%] left-[16%] hidden h-px bg-gradient-to-l from-transparent via-gold/40 to-transparent md:block" />
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.12}>
            <div className="relative text-center">
              <div className="gold-border glass mx-auto flex size-20 items-center justify-center rounded-full">
                <span className="font-display text-3xl font-bold text-gold-gradient">{i + 1}</span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs leading-7 text-ink-soft">{s.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────── الدول ───────────── */

function Countries() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <Reveal>
        <div className="glass rounded-3xl p-8 sm:p-10">
          <div className="flex flex-col items-center justify-between gap-8 lg:flex-row">
            <div className="text-center lg:text-start">
              <h2 className="font-display text-3xl font-bold">دول مجلس التعاون</h2>
              <p className="mt-2 text-ink-soft">نبدأ بالمملكة، ثم نكمل الخليج دولةً دولة.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {countries.map((c) => (
                <span
                  key={c.name}
                  className={`rounded-xl px-4 py-2 text-sm ${
                    c.live
                      ? "bg-gradient-to-l from-gold-hi via-gold to-gold-lo font-semibold text-bg"
                      : "border border-white/10 bg-white/[0.03] text-ink-dim"
                  }`}
                >
                  {c.name}
                  {!c.live && <span className="ms-2 text-[10px]">قريباً</span>}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────── الدعوة الأخيرة ───────────── */

function FinalCta() {
  return (
    <section id="join" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20">
      <Reveal>
        <div className="gold-border relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-deep/60 via-bg-2 to-bg p-10 text-center sm:p-16">
          <div className="absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-gold/20 blur-[100px]" />
          <Logo className="relative mx-auto size-14" />
          <h2 className="relative mt-6 font-display text-4xl font-bold sm:text-5xl">
            كن من أوائل من يستخدم <span className="text-gold-gradient">{brand.nameAr}</span>
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg leading-8 text-ink-soft">
            للأفراد والشركات، وللمترجمين والمحكّمين ومكاتب التأسيس والمحامين الراغبين بالانضمام.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <span className="rounded-xl bg-gradient-to-l from-gold-hi via-gold to-gold-lo px-6 py-3 font-semibold text-bg">
              قائمة الانتظار — قريباً
            </span>
            <span className="rounded-xl border border-white/15 px-6 py-3 text-ink">انضم كمقدم خدمة</span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────── التذييل ───────────── */

function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/5">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-ink-dim sm:flex-row">
        <div className="flex items-center gap-3">
          <Logo className="size-6" />
          <span>
            {brand.nameAr} — {brand.taglineAr}
          </span>
        </div>
        <span>{brand.disclaimerAr}</span>
      </div>
    </footer>
  );
}
