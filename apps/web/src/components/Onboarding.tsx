"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { brand, countries } from "@mawil/shared";
import { useAuth } from "./auth/AuthProvider";
import Logo from "./Logo";

// يُحفظ عند الإكمال أو التخطي أو الإغلاق، فلا تظهر الرحلة تلقائياً بعدها
const KEY = "mawil:tour:v4";

/** يعيد تشغيل الرحلة (من صفحة «عن موئل») */
export const TOUR_EVENT = "mawil:tour";

/** مراحل «اكتشف موئل» بنصوصها كما في صفحة «عن موئل» */
const stages = [
  { id: "welcome", label: "أهلاً بك" },
  { id: "infer", label: "تستدلّ", body: "تصل إلى النصوص والتشريعات والأحكام من مصادرها، وتستكشف ما يرتبط بها." },
  { id: "explore", label: "تستكشف", body: "تطرح تساؤلاتك، وتبحث وتحلل وتربط المعلومات باستخدام الذكاء الاصطناعي." },
  { id: "assist", label: "تستعين", body: "تصل إلى الخبرات القانونية والمختصين عندما تحتاج إليهم." },
  {
    id: "horizon",
    label: "من الخليج، إلى آفاق أوسع.",
    body: "نبدأ بدول مجلس التعاون الخليجي، والمملكة العربية السعودية أولاً، ونبني موئل ليتّسع لأنظمة دول أخرى.",
  },
] as const;

export default function Onboarding() {
  return (
    <Suspense fallback={null}>
      <Journey />
    </Suspense>
  );
}

function Journey() {
  const path = usePathname();
  const { ready, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const startX = useRef<number | null>(null);
  const last = stages.length - 1;

  const markSeen = () => {
    try {
      localStorage.setItem(KEY, new Date().toISOString());
    } catch {}
  };

  // تظهر تلقائياً للزائر الجديد فقط. صاحب الحساب ليس زائراً جديداً، وله تجربة التخصيص المستقلة
  useEffect(() => {
    if (!ready) return;
    let seen = false;
    try {
      seen = Boolean(localStorage.getItem(KEY));
    } catch {}
    if (user) {
      if (!seen) markSeen();
      return;
    }
    if (!seen && !/^\/(admin|auth|reset-password|login|signup|forgot-password|welcome)/.test(path)) setOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    const replay = () => {
      setDir(1);
      setI(0);
      setOpen(true);
    };
    window.addEventListener(TOUR_EVENT, replay);
    return () => window.removeEventListener(TOUR_EVENT, replay);
  }, []);

  const close = useCallback(() => {
    markSeen();
    setOpen(false);
  }, []);

  const go = useCallback(
    (k: number) => {
      if (k < 0 || k > last) return;
      setDir(k > i ? 1 : -1);
      setI(k);
    },
    [i, last],
  );
  const next = useCallback(() => (i < last ? go(i + 1) : close()), [i, last, go, close]);
  const prev = useCallback(() => go(i - 1), [i, go]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      // الواجهة من اليمين لليسار: السهم الأيسر للأمام
      if (e.key === "ArrowLeft") next();
      if (e.key === "ArrowRight") prev();
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, next, prev, close]);

  if (!open) return null;
  const stage = stages[i];

  return (
    <div className="tw-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-ink/25 backdrop-blur-[5px] sm:items-center sm:p-6" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`اكتشف ${brand.nameAr}`}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (dx < -60) next();
          if (dx > 60) prev();
        }}
        className="tw-panel relative flex h-[92dvh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-bg-2 shadow-[0_50px_120px_-40px_rgba(20,26,56,0.55)] sm:h-[min(88vh,660px)] sm:w-[min(94vw,980px)] sm:rounded-[2rem] lg:w-[70vw] lg:max-w-[1180px]"
      >
        {/* الرأس */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-4 sm:px-7 sm:pt-5">
          <span className="flex items-center gap-2 text-sm text-ink-soft">
            <Logo className="h-5 w-6" />
            اكتشف {brand.nameArVocalized}
          </span>
          <button onClick={close} className="flex items-center gap-1 rounded-full bg-bg-2/80 px-3 py-1.5 text-sm text-ink-soft backdrop-blur transition hover:bg-lav/20 hover:text-ink">
            {i < last ? "تخطي" : "إغلاق"}
            <X className="size-4" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,44%)_1fr] lg:grid-cols-[1.08fr_1fr] lg:grid-rows-1">
          {/* الرسم */}
          <div className="relative overflow-hidden bg-gradient-to-b from-ivory via-ivory/70 to-bg-2 lg:bg-gradient-to-l lg:from-ivory lg:via-ivory/60">
            <div key={stage.id} className="absolute inset-0 flex items-center justify-center p-6 pt-14 lg:p-12">
              <Visual id={stage.id} />
            </div>
          </div>

          {/* النص */}
          <div className="flex min-h-0 flex-col justify-center overflow-y-auto px-7 pb-4 sm:px-10 lg:px-14 lg:pt-10">
            <div key={stage.id} className={dir === 1 ? "tw-text-next" : "tw-text-prev"}>
              {stage.id === "welcome" ? (
                <>
                  <p className="text-lg text-ink-soft">أهلاً بك في</p>
                  <h2 className="mt-1 font-brand text-6xl font-semibold leading-tight text-ink sm:text-7xl">{brand.nameArVocalized}</h2>
                  <p className="mt-2 text-ink-soft">{brand.taglineArLight}.</p>
                  <p className="mt-8 font-display text-2xl font-semibold leading-snug text-ink sm:text-[1.7rem]">للمعرفة مرجع، وللخبرة موئل.</p>
                  <p className="mt-3 max-w-sm text-lg leading-8 text-ink-soft">مساحة واحدة تجمع النص القانوني والبحث الذكي والخبرة المهنية.</p>
                </>
              ) : stage.id === "horizon" ? (
                <>
                  <h2 className="font-display text-3xl font-bold leading-snug text-ink sm:text-4xl">{stage.label}</h2>
                  <p className="mt-4 max-w-md text-lg leading-9 text-ink-soft">{stage.body}</p>
                  <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                    {countries.map((c, k) => (
                      <li key={c.slug} style={{ animationDelay: `${300 + k * 140}ms` }} className="tw-fade flex items-center gap-1.5 text-ink">
                        <span className={`size-1.5 rotate-45 ${c.libraryReady ? "bg-brand" : "bg-lav"}`} />
                        {c.nameAr}
                      </li>
                    ))}
                    <li style={{ animationDelay: `${300 + countries.length * 140}ms` }} className="tw-fade text-ink-dim">
                      ودول أخرى لاحقاً
                    </li>
                  </ul>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-mauve">في {brand.nameArVocalized}</p>
                  <h2 className="mt-1 font-display text-5xl font-bold text-ink sm:text-6xl">{stage.label}</h2>
                  <p className="mt-5 max-w-md text-lg leading-9 text-ink-soft sm:text-xl sm:leading-10">{stage.body}</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* التنقل */}
        <div className="flex items-center gap-4 border-t border-ink/[0.06] px-5 py-4 sm:px-7">
          <div className="flex flex-1 items-center gap-1.5" role="tablist" aria-label="مراحل الرحلة">
            {stages.map((s, k) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={k === i}
                aria-label={s.label}
                title={s.label}
                onClick={() => go(k)}
                className="group flex h-6 max-w-16 flex-1 items-center"
              >
                <span className="relative h-1 w-full overflow-hidden rounded-full bg-ink/10 transition group-hover:bg-ink/20">
                  <span className={`absolute inset-y-0 right-0 rounded-full bg-brand transition-all duration-500 ${k < i ? "w-full" : k === i ? "w-full" : "w-0"}`} />
                </span>
              </button>
            ))}
          </div>
          {i > 0 && (
            <button onClick={prev} className="flex items-center gap-1 rounded-2xl px-4 py-3 text-ink-soft transition hover:bg-ink/[0.04] hover:text-ink">
              <ChevronRight className="size-5" />
              <span className="hidden sm:inline">السابق</span>
            </button>
          )}
          <button
            onClick={next}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl bg-brand px-5 py-3 font-semibold text-ivory transition hover:bg-brand-lo active:scale-95 sm:px-6"
          >
            {i < last ? "التالي" : "ابدأ رحلتك مع موئل"}
            <ChevronLeft className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────── رسومات المراحل: أشكال هندسية من هوية موئل (القوس والشريطان) ───────── */

const NAVY = "#2f3f75";
const NAVY_LO = "#1e2648";
const LAV = "#b7add0";
const LAV_HI = "#d6cfe6";
const IVORY = "#f7f1e6";

/** قوس بوابة: يمين ويسار مستقيمان وأعلى نصف دائري */
const arch = (cx: number, bottom: number, w: number, h: number) => {
  const r = w / 2;
  return `M${cx - r} ${bottom}V${bottom - h + r}a${r} ${r} 0 0 1 ${w} 0V${bottom}`;
};

function Visual({ id }: { id: (typeof stages)[number]["id"] }) {
  const d = (ms: number) => ({ animationDelay: `${ms}ms` });
  return (
    <svg viewBox="0 0 400 340" className="h-full max-h-[440px] w-full max-w-[520px] overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="tw-navy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a5e9c" />
          <stop offset="1" stopColor={NAVY_LO} />
        </linearGradient>
        <linearGradient id="tw-lav" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LAV_HI} />
          <stop offset="1" stopColor="#9f94bd" />
        </linearGradient>
      </defs>

      {id === "welcome" && (
        <g>
          {/* أقواس تتسع حول الشعار كأنها مدخل */}
          {[150, 200, 250, 300].map((w, k) => (
            <path key={w} d={arch(200, 320, w, w * 0.95)} fill="none" stroke={LAV} strokeWidth={k === 0 ? 2 : 1.4} strokeOpacity={1 - k * 0.2} className="tw-draw" style={{ ...d(k * 160), ["--len" as string]: 900 }} />
          ))}
          <g className="tw-pop" style={d(550)}>
            <foreignObject x="120" y="120" width="160" height="140">
              <Logo className="h-full w-full" />
            </foreignObject>
          </g>
          <line x1="60" y1="320" x2="340" y2="320" stroke={LAV} strokeWidth="1.4" className="tw-draw" style={{ ...d(200), ["--len" as string]: 300 }} />
        </g>
      )}

      {id === "infer" && (
        <g>
          {/* نص المصدر: لوح على شكل قوس، تظهر أسطره تباعاً */}
          <path d={arch(150, 315, 170, 270)} fill="url(#tw-navy)" className="tw-rise" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <rect
              key={k}
              x={k === 2 ? 92 : 92}
              y={140 + k * 26}
              width={k === 5 ? 70 : k % 2 ? 100 : 116}
              height={k === 2 ? 12 : 8}
              rx={k === 2 ? 6 : 4}
              fill={k === 2 ? LAV : IVORY}
              fillOpacity={k === 2 ? 1 : 0.55}
              className="tw-rise"
              style={d(300 + k * 110)}
            />
          ))}
          {/* الروابط إلى النصوص المرتبطة */}
          {[
            [262, 118],
            [300, 196],
            [262, 274],
          ].map(([x, y], k) => (
            <g key={k}>
              <path
                d={`M208 198 C 236 198, ${x - 40} ${y}, ${x - 16} ${y}`}
                fill="none"
                stroke={LAV}
                strokeWidth="2"
                strokeLinecap="round"
                className="tw-draw"
                style={{ ...d(1000 + k * 180), ["--len" as string]: 220 }}
              />
              <g className="tw-pop" style={d(1250 + k * 180)}>
                <path d={arch(x + 14, y + 26, 44, 56)} fill={k === 1 ? "url(#tw-lav)" : "#fff"} stroke={k === 1 ? "none" : LAV} strokeWidth="1.6" />
                <rect x={x + 2} y={y + 4} width="24" height="4" rx="2" fill={k === 1 ? IVORY : LAV} />
                <rect x={x + 2} y={y + 12} width="16" height="4" rx="2" fill={k === 1 ? IVORY : LAV} opacity=".7" />
              </g>
            </g>
          ))}
        </g>
      )}

      {id === "explore" && (
        <g>
          {/* أسئلة متفرقة تتجه إلى البوابة */}
          {[
            [40, 110, 0],
            [24, 190, 500],
            [56, 260, 1000],
            [70, 150, 1500],
            [36, 230, 2000],
          ].map(([x, y, delay], k) => (
            <rect
              key={k}
              x={x}
              y={y}
              width="12"
              height="12"
              rx="2"
              transform={`rotate(45 ${x + 6} ${y + 6})`}
              fill={k % 2 ? LAV : NAVY}
              className="tw-drift"
              style={{ animationDelay: `${delay}ms`, ["--dx" as string]: "120px" }}
            />
          ))}
          {/* البوابة */}
          <g className="tw-rise">
            <path d={arch(200, 315, 150, 230)} fill="url(#tw-lav)" opacity=".45" />
            <path d={arch(200, 315, 116, 196)} fill="url(#tw-navy)" />
          </g>
          {[0, 1].map((k) => (
            <path key={k} d={arch(200, 315, 150, 230)} fill="none" stroke={LAV} strokeWidth="1.5" className="tw-ripple" style={d(400 + k * 1300)} />
          ))}
          {/* التحليل والربط: ثلاثة مسارات تلتقي في نقطة واحدة */}
          {[200, 230, 260].map((y, k) => (
            <path key={y} d={`M172 ${y} C 192 ${y}, 204 230, 222 230`} fill="none" stroke={IVORY} strokeOpacity=".75" strokeWidth="2" strokeLinecap="round" className="tw-draw" style={{ ...d(700 + k * 140), ["--len" as string]: 120 }} />
          ))}
          <circle cx="224" cy="230" r="6" fill={LAV_HI} className="tw-pop" style={d(1200)} />
          {/* النتيجة: أسطر منظمة خارج البوابة */}
          {[0, 1, 2].map((k) => (
            <rect key={k} x="296" y={196 + k * 22} width={[72, 56, 64][k]} height="8" rx="4" fill={k === 0 ? NAVY : LAV} className="tw-rise" style={d(1400 + k * 140)} />
          ))}
        </g>
      )}

      {id === "assist" && (
        <g>
          {/* أنت */}
          <g className="tw-rise">
            <path d={arch(96, 300, 84, 120)} fill="url(#tw-lav)" />
            <circle cx="96" cy="222" r="13" fill={IVORY} />
          </g>
          {/* المختصون */}
          {[
            [300, 300, 96, 150, 1],
            [356, 300, 56, 86, 0],
            [250, 300, 52, 78, 0],
          ].map(([cx, b, w, h, main], k) => (
            <g key={k} className="tw-rise" style={d(250 + k * 150)} opacity={main ? 1 : 0.4}>
              <path d={arch(cx, b, w, h)} fill={main ? "url(#tw-navy)" : NAVY} />
              <circle cx={cx} cy={b - h + w / 2 + (main ? 28 : 16)} r={main ? 14 : 8} fill={IVORY} fillOpacity={main ? 1 : 0.6} />
            </g>
          ))}
          {/* الجسر */}
          <path d="M120 186 C 170 92, 250 92, 290 160" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0" className="tw-draw" style={{ ...d(800), ["--len" as string]: 260 }} />
          <g className="tw-pop" style={d(1500)}>
            <rect x="196" y="98" width="18" height="18" rx="3" transform="rotate(45 205 107)" fill={LAV_HI} stroke={NAVY} strokeWidth="2" />
          </g>
          <line x1="40" y1="300" x2="380" y2="300" stroke={LAV} strokeWidth="1.4" className="tw-draw" style={{ ...d(100), ["--len" as string]: 360 }} />
        </g>
      )}

      {id === "horizon" && (
        <g>
          {/* الأفق: نصف دوائر تتسع، والخليج أولها */}
          {[110, 170, 230].map((r, k) => (
            <path
              key={r}
              d={`M${200 - r} 300 A ${r} ${r} 0 0 1 ${200 + r} 300`}
              fill="none"
              stroke={k === 0 ? NAVY : LAV}
              strokeWidth={k === 0 ? 2.5 : 1.5}
              strokeDasharray={k === 2 ? "4 8" : undefined}
              className={k === 2 ? "tw-fade" : "tw-draw"}
              style={{ ...d(k * 350), ["--len" as string]: 760 }}
            />
          ))}
          {countries.map((c, k) => {
            const a = Math.PI * (0.18 + (k * 0.64) / (countries.length - 1));
            const x = 200 - 110 * Math.cos(a);
            const y = 300 - 110 * Math.sin(a);
            return <circle key={c.slug} cx={x} cy={y} r={c.libraryReady ? 9 : 7} fill={c.libraryReady ? NAVY : LAV} className="tw-pop" style={d(500 + k * 140)} />;
          })}
          {[0.2, 0.42, 0.62, 0.82].map((t, k) => {
            const a = Math.PI * t;
            return <circle key={k} cx={200 - 230 * Math.cos(a)} cy={300 - 230 * Math.sin(a)} r="4" fill={LAV} className="tw-glow" style={d(1600 + k * 300)} />;
          })}
          <path d={arch(200, 300, 60, 78)} fill="url(#tw-navy)" className="tw-pop" style={d(250)} />
          <line x1="20" y1="300" x2="380" y2="300" stroke={LAV} strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
}
