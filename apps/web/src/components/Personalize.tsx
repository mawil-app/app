"use client";

import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { goalOptions, usageOptions, type Usage } from "@mawil/shared";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "./auth/AuthProvider";
import Logo from "./Logo";

/**
 * تجربة التخصيص بعد التسجيل: مستقلة عن رحلة «اكتشف موئل».
 * تظهر لكل حساب لم يكمل التخصيص ولم يتخطّه (personalized_at فارغ)، ومنها الحسابات القديمة.
 */
export default function PersonalizeGate() {
  return (
    <Suspense fallback={null}>
      <Gate />
    </Suspense>
  );
}

function Gate() {
  const path = usePathname();
  const { ready, user, profile } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const show =
    ready && user && profile && !profile.personalized_at && !profile.suspended && !dismissed && !/^\/(auth|reset-password|welcome)/.test(path);

  useEffect(() => {
    if (!show) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [show]);

  if (!show) return null;
  return (
    <div className="tw-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-ink/25 backdrop-blur-[5px] sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="لنتعرّف عليك"
        className="tw-panel flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-bg-2 shadow-[0_50px_120px_-40px_rgba(20,26,56,0.55)] sm:max-h-[88vh] sm:w-[min(94vw,720px)] sm:rounded-[2rem]"
      >
        <PersonalizeFlow onDone={() => setDismissed(true)} />
      </div>
    </div>
  );
}

/** المرحلتان: «كيف تصف نفسك؟» ثم «ماذا تود أن تحقق؟». embedded: صفحة واحدة في إعدادات الحساب */
export function PersonalizeFlow({ onDone, embedded = false }: { onDone?: () => void; embedded?: boolean }) {
  const { user, profile, refresh } = useAuth();
  const [step, setStep] = useState<0 | 1>(0);
  const [usage, setUsage] = useState<Usage | null>(profile?.usage ?? null);
  const [goals, setGoals] = useState<string[]>(profile?.goals ?? []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const toggle = (g: string) => setGoals((x) => (x.includes(g) ? x.filter((v) => v !== g) : [...x, g]));

  async function save(skip = false) {
    if (!user) return;
    setBusy(true);
    setMsg(null);
    const row = skip ? { personalized_at: new Date().toISOString() } : { usage, goals, personalized_at: new Date().toISOString() };
    const { error } = await supabase().from("profiles").update(row).eq("id", user.id);
    await refresh();
    setBusy(false);
    if (error) return setMsg({ ok: false, text: "تعذّر الحفظ. حاول مرة أخرى." });
    if (embedded) setMsg({ ok: true, text: "حُفظت اختياراتك، وستتغير الاقتراحات بحسبها." });
    onDone?.();
  }

  const first = profile?.full_name?.trim().split(/\s+/)[0];

  const Usage = (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {usageOptions.map((o, k) => {
        const on = usage === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => setUsage(o.id)}
            aria-pressed={on}
            style={{ animationDelay: `${k * 50}ms` }}
            className={`fade-up flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-start transition ${
              on ? "border-brand bg-lav/15 ring-4 ring-lav/20" : "border-ink/10 bg-bg-2 hover:border-brand/30"
            }`}
          >
            <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition ${on ? "border-brand bg-brand" : "border-ink/20"}`}>
              {on && <span className="size-2 rounded-full bg-ivory" />}
            </span>
            <span>
              <span className="block font-semibold text-ink">{o.titleAr}</span>
              {o.hintAr && <span className="mt-0.5 block text-xs text-ink-soft">{o.hintAr}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );

  const Goals = (
    <div className="flex flex-wrap gap-2.5">
      {goalOptions.map((o, k) => {
        const on = goals.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => toggle(o.id)}
            aria-pressed={on}
            style={{ animationDelay: `${k * 50}ms` }}
            className={`fade-up flex items-center gap-2 rounded-full border px-4 py-2.5 text-[0.95rem] transition active:scale-95 ${
              on ? "border-brand bg-brand text-ivory" : "border-ink/10 bg-bg-2 text-ink hover:border-brand/30"
            }`}
          >
            {on && <Check className="size-4" />}
            {o.titleAr}
          </button>
        );
      })}
    </div>
  );

  if (embedded) {
    return (
      <div className="space-y-8">
        <section>
          <h3 className="mb-1 font-semibold text-ink">كيف تصف نفسك؟</h3>
          <p className="mb-4 text-sm text-ink-soft">نخصص لك الاقتراحات والأدوات بحسب اختيارك، ولا يقيّد ذلك وصولك لأي جزء من موئل.</p>
          {Usage}
        </section>
        <section>
          <h3 className="mb-1 font-semibold text-ink">ماذا تود أن تحقق؟</h3>
          <p className="mb-4 text-sm text-ink-soft">يمكنك اختيار أكثر من هدف.</p>
          {Goals}
        </section>
        {msg && <p className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.text}</p>}
        <button disabled={busy} onClick={() => save()} className="rounded-xl bg-brand px-6 py-3 font-semibold text-ivory transition hover:bg-brand-lo disabled:opacity-50">
          حفظ
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between px-6 pt-5 sm:px-8">
        <span className="flex items-center gap-2 text-sm text-ink-soft">
          <Logo className="h-5 w-6" />
          لنتعرّف عليك
        </span>
        <button onClick={() => save(true)} disabled={busy} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-ink-soft transition hover:bg-lav/20 hover:text-ink">
          تخطي
          <X className="size-4" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-5 pb-2 sm:px-8">
        <div key={step} className="tw-text-next">
          {step === 0 ? (
            <>
              <p className="text-sm text-mauve">{first ? `أهلاً ${first}، ` : ""}حسابك جاهز.</p>
              <h2 className="mt-1 font-display text-3xl font-bold text-ink">كيف تصف نفسك؟</h2>
              <p className="mt-2 mb-6 leading-7 text-ink-soft">نكيّف موئل بحسب احتياجك: الاقتراحات والأسئلة والأدوات ومساحتك الشخصية.</p>
              {Usage}
            </>
          ) : (
            <>
              <h2 className="font-display text-3xl font-bold text-ink">ماذا تود أن تحقق؟</h2>
              <p className="mt-2 mb-6 leading-7 text-ink-soft">اختر ما يناسبك، ويمكنك اختيار أكثر من هدف.</p>
              {Goals}
            </>
          )}
        </div>
        {msg && <p className="mt-4 text-sm text-red-700">{msg.text}</p>}
        <p className="mt-6 text-xs text-ink-dim">تستطيع تعديل اختياراتك لاحقاً من «حسابي ← التخصيص».</p>
      </div>

      <div className="flex items-center gap-3 border-t border-ink/[0.06] px-6 py-4 sm:px-8">
        <div className="flex flex-1 gap-1.5">
          {[0, 1].map((k) => (
            <button key={k} onClick={() => setStep(k as 0 | 1)} aria-label={k ? "ماذا تود أن تحقق؟" : "كيف تصف نفسك؟"} className="flex h-6 w-8 items-center sm:w-14">
              <span className={`h-1 w-full rounded-full transition-colors duration-500 ${k <= step ? "bg-brand" : "bg-ink/10"}`} />
            </button>
          ))}
        </div>
        {step === 1 && (
          <button onClick={() => setStep(0)} className="flex items-center gap-1 rounded-2xl px-4 py-3 text-ink-soft hover:bg-ink/[0.04] hover:text-ink">
            <ChevronRight className="size-5" />
            السابق
          </button>
        )}
        {step === 0 ? (
          <button onClick={() => setStep(1)} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl bg-brand px-5 py-3 font-semibold text-ivory sm:px-6 transition hover:bg-brand-lo active:scale-95">
            التالي
            <ChevronLeft className="size-5" />
          </button>
        ) : (
          <button
            onClick={() => save()}
            disabled={busy}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl bg-brand px-5 py-3 font-semibold text-ivory sm:px-6 transition hover:bg-brand-lo active:scale-95 disabled:opacity-60"
          >
            احفظ وابدأ
            <ChevronLeft className="size-5" />
          </button>
        )}
      </div>
    </>
  );
}
