"use client";

import { ArrowRight, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { providerKinds } from "@mawil/shared";
import { IconLawyer, IconSearch, IconTile } from "@/components/icons/MawilIcons";
import { supabase } from "@/lib/supabase/client";
import { AccountsSoon } from "./RequireAuth";
import { useAuth } from "./AuthProvider";
import { Field, Notice, Submit, arError, origin } from "./ui";

type Type = "individual" | "professional";

/** إنشاء حساب: اختيار النوع ثم البيانات الأساسية ثم التحقق من البريد */
export default function SignupFlow({ initial }: { initial?: Type }) {
  const { enabled } = useAuth();
  const [type, setType] = useState<Type | null>(initial ?? null);
  const [kind, setKind] = useState<string>("lawyer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (!enabled) return <AccountsSoon />;

  if (sentTo) {
    return (
      <div className="fade-up mx-auto max-w-md text-center">
        <MailCheck className="mx-auto size-12 text-brand" />
        <h2 className="mt-4 font-display text-2xl font-semibold text-ink">تحقق من بريدك</h2>
        <p className="mt-2 leading-7 text-ink-soft">
          أرسلنا رابط تفعيل إلى <span dir="ltr" className="font-medium text-ink">{sentTo}</span>. افتح الرابط لتفعيل حسابك
          {type === "professional" ? " واستكمال ملفك المهني." : "."}
        </p>
        <p className="mt-4 text-xs text-ink-dim">لم تصلك؟ تحقق من مجلد الرسائل غير المرغوبة.</p>
      </div>
    );
  }

  if (!type) {
    return (
      <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
        {(
          [
            { id: "individual", icon: IconSearch, title: "حساب مستفيد", body: "للبحث القانوني، واستخدام المكتبة والبحث الذكي، والاستفادة من الخدمات المهنية." },
            { id: "professional", icon: IconLawyer, title: "حساب مهني", body: "للمختصين والمكاتب الراغبين في تقديم خدماتهم عبر موئل." },
          ] as const
        ).map((o) => (
          <button
            key={o.id}
            onClick={() => setType(o.id)}
            className="group fade-up flex flex-col items-start gap-4 rounded-3xl border border-ink/8 bg-bg-2 p-6 text-start transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_20px_40px_-30px_rgba(30,38,72,0.5)]"
          >
            <IconTile icon={o.icon} size="lg" />
            <span className="font-display text-xl font-semibold text-ink">{o.title}</span>
            <span className="text-sm leading-7 text-ink-soft">{o.body}</span>
          </button>
        ))}
        <p className="text-center text-sm text-ink-soft sm:col-span-2">
          لديك حساب؟{" "}
          <Link href="/login" className="font-semibold text-brand hover:underline">
            سجّل الدخول
          </Link>
        </p>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    if (password.length < 8) return setError("كلمة المرور ٨ أحرف على الأقل.");
    if (!f.get("terms")) return setError("يلزم الموافقة على الشروط وسياسة الخصوصية.");
    setBusy(true);
    setError(null);
    const { error } = await supabase().auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin()}/auth/callback?next=${type === "professional" ? "/pro" : "/welcome"}`,
        data: {
          full_name: String(f.get("name")).trim(),
          account_type: type,
          provider_kind: type === "professional" ? kind : undefined,
        },
      },
    });
    setBusy(false);
    if (error) return setError(arError(error.message));
    setSentTo(email);
  }

  return (
    <form onSubmit={submit} className="fade-up mx-auto max-w-md space-y-4">
      <button type="button" onClick={() => setType(null)} className="flex items-center gap-1 text-sm text-brand hover:underline">
        <ArrowRight className="size-4" />
        {type === "individual" ? "حساب مستفيد" : "حساب مهني"} · تغيير
      </button>

      {type === "professional" && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">نوع الحساب المهني</legend>
          <div className="grid gap-2">
            {providerKinds.map((p) => (
              <label
                key={p.kind}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                  kind === p.kind ? "border-brand bg-lav/15 text-ink" : "border-ink/10 text-ink-soft hover:border-brand/30"
                }`}
              >
                <input type="radio" name="kind" value={p.kind} checked={kind === p.kind} onChange={() => setKind(p.kind)} className="accent-[var(--color-brand)]" />
                {p.titleAr}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <Field name="name" label={type === "professional" ? "الاسم أو اسم المنشأة" : "الاسم الكامل"} required autoComplete="name" />
      <Field name="email" type="email" label="البريد الإلكتروني" required autoComplete="email" dir="ltr" />
      <Field name="password" type="password" label="كلمة المرور" required minLength={8} autoComplete="new-password" hint="٨ أحرف على الأقل" />
      <label className="flex items-start gap-2 text-sm leading-6 text-ink-soft">
        <input type="checkbox" name="terms" className="mt-1 accent-[var(--color-brand)]" />
        <span>
          أوافق على{" "}
          <Link href="/terms" target="_blank" className="text-brand underline">
            شروط الاستخدام
          </Link>{" "}
          و
          <Link href="/privacy" target="_blank" className="text-brand underline">
            سياسة الخصوصية
          </Link>
          .
        </span>
      </label>
      {type === "professional" && (
        <Notice tone="info">بعد تفعيل الحساب تستكمل ملفك المهني ومستندات التحقق، ويُراجع قبل ظهورك كمختص معتمد.</Notice>
      )}
      {error && <Notice>{error}</Notice>}
      <Submit busy={busy}>إنشاء الحساب</Submit>
    </form>
  );
}
