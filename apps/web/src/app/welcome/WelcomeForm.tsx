"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { usageOptions, type Usage } from "@mawil/shared";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthProvider";
import { supabase } from "@/lib/supabase/client";

/** شاشة التخصيص الاختيارية بعد إنشاء الحساب */
export default function WelcomeForm({ embedded = false }: { embedded?: boolean }) {
  return (
    <RequireAuth>
      <Inner embedded={embedded} />
    </RequireAuth>
  );
}

function Inner({ embedded }: { embedded: boolean }) {
  const { user, profile, refresh } = useAuth();
  const router = useRouter();
  const [usage, setUsage] = useState<Usage | null>(profile?.usage ?? null);
  const [saving, setSaving] = useState(false);

  async function save(value: Usage | null) {
    setSaving(true);
    await supabase().from("profiles").update({ usage: value }).eq("id", user!.id);
    await refresh();
    setSaving(false);
    if (!embedded) router.replace("/");
  }

  return (
    <div className="fade-up">
      {!embedded && (
        <>
          <p className="text-sm text-mauve">مرحباً {profile?.full_name?.split(" ")[0]}، حسابك جاهز.</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">كيف تستخدم موئل؟</h1>
          <p className="mt-2 leading-7 text-ink-soft">
            نخصص لك الاقتراحات والأدوات بحسب اختيارك، ولا يقيّد ذلك وصولك لأي جزء من موئل. تستطيع تعديله لاحقاً من حسابك.
          </p>
        </>
      )}
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        {usageOptions.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setUsage(o.id)}
            aria-pressed={usage === o.id}
            className={`rounded-2xl border px-4 py-3.5 text-start transition ${
              usage === o.id ? "pop border-brand bg-lav/15" : "border-ink/10 bg-bg-2 hover:border-brand/30"
            }`}
          >
            <span className="block font-semibold text-ink">{o.titleAr}</span>
            {o.hintAr && <span className="mt-0.5 block text-xs text-ink-soft">{o.hintAr}</span>}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          disabled={!usage || saving}
          onClick={() => save(usage)}
          className="rounded-xl bg-brand px-6 py-3 font-semibold text-ivory transition hover:bg-brand-lo disabled:opacity-50"
        >
          {embedded ? "حفظ" : "متابعة"}
        </button>
        {!embedded && (
          <button onClick={() => router.replace("/")} className="rounded-xl px-5 py-3 text-ink-soft hover:text-ink">
            تخطي الآن
          </button>
        )}
      </div>
    </div>
  );
}
