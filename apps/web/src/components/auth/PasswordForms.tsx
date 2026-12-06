"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { AccountsSoon } from "./RequireAuth";
import { useAuth } from "./AuthProvider";
import { Field, Notice, Submit, arError, origin } from "./ui";

export function ForgotForm() {
  const { enabled } = useAuth();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!enabled) return <AccountsSoon />;
  if (done) return <Notice tone="ok">إن كان البريد مسجّلاً فستصلك رسالة فيها رابط لتعيين كلمة مرور جديدة.</Notice>;
  return (
    <form
      className="mx-auto max-w-sm space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const email = String(new FormData(e.currentTarget).get("email")).trim();
        const { error } = await supabase().auth.resetPasswordForEmail(email, {
          redirectTo: `${origin()}/auth/callback?next=/reset-password`,
        });
        setBusy(false);
        if (error) return setError(arError(error.message));
        setDone(true);
      }}
    >
      <Field name="email" type="email" label="البريد الإلكتروني" required dir="ltr" />
      {error && <Notice>{error}</Notice>}
      <Submit busy={busy}>أرسل رابط الاستعادة</Submit>
    </form>
  );
}

/** تعيين كلمة مرور جديدة (بعد رابط الاستعادة، أو من إعدادات الحساب) */
export function NewPasswordForm({ after = "/" }: { after?: string }) {
  const { enabled, user } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  if (!enabled) return <AccountsSoon />;
  if (!user) return <Notice>افتح رابط الاستعادة من بريدك أولاً، أو سجّل الدخول.</Notice>;
  return (
    <form
      className="max-w-sm space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = new FormData(form);
        const pw = String(f.get("password"));
        if (pw.length < 8) return setMsg({ tone: "error", text: "كلمة المرور ٨ أحرف على الأقل." });
        if (pw !== String(f.get("confirm"))) return setMsg({ tone: "error", text: "كلمتا المرور غير متطابقتين." });
        setBusy(true);
        const { error } = await supabase().auth.updateUser({ password: pw });
        setBusy(false);
        if (error) return setMsg({ tone: "error", text: arError(error.message) });
        form.reset();
        setMsg({ tone: "ok", text: "تم تغيير كلمة المرور." });
        if (after !== "stay") setTimeout(() => router.replace(after), 900);
      }}
    >
      <Field name="password" type="password" label="كلمة المرور الجديدة" required minLength={8} autoComplete="new-password" />
      <Field name="confirm" type="password" label="تأكيد كلمة المرور" required autoComplete="new-password" />
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <Submit busy={busy}>حفظ كلمة المرور</Submit>
    </form>
  );
}
