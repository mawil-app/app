"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { AccountsSoon } from "./RequireAuth";
import { useAuth } from "./AuthProvider";
import { Field, Notice, Submit, arError, nextParam, origin } from "./ui";

export default function LoginForm() {
  const { enabled } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unconfirmed, setUnconfirmed] = useState<string | null>(null);
  const [linkError, setLinkError] = useState(false);

  useEffect(() => setLinkError(new URLSearchParams(window.location.search).get("error") === "link"), []);

  if (!enabled) return <AccountsSoon />;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    setBusy(true);
    setError(null);
    const db = supabase();
    const { data, error } = await db.auth.signInWithPassword({ email, password: String(f.get("password")) });
    if (error) {
      setBusy(false);
      setError(arError(error.message));
      if (error.message.toLowerCase().includes("not confirmed")) setUnconfirmed(email);
      return;
    }
    const { data: p } = await db.from("profiles").select("account_type, role").eq("id", data.user.id).single();
    const fallback = p?.role === "admin" ? "/admin" : p?.account_type === "professional" ? "/pro" : "/";
    router.replace(nextParam(fallback));
  }

  async function resend() {
    if (!unconfirmed) return;
    await supabase().auth.resend({ type: "signup", email: unconfirmed, options: { emailRedirectTo: `${origin()}/auth/callback` } });
    setError(null);
    setUnconfirmed(null);
    setLinkError(false);
    alert("أعدنا إرسال رابط التفعيل.");
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      {linkError && <Notice>الرابط غير صالح أو انتهت صلاحيته. سجّل الدخول أو اطلب رابطاً جديداً.</Notice>}
      <Field name="email" type="email" label="البريد الإلكتروني" required autoComplete="email" dir="ltr" />
      <Field name="password" type="password" label="كلمة المرور" required autoComplete="current-password" />
      <div className="text-end">
        <Link href="/forgot-password" className="text-sm text-brand hover:underline">
          نسيت كلمة المرور؟
        </Link>
      </div>
      {error && (
        <Notice>
          {error}
          {unconfirmed && (
            <button type="button" onClick={resend} className="ms-1 font-semibold underline">
              أعد إرسال الرابط
            </button>
          )}
        </Notice>
      )}
      <Submit busy={busy}>تسجيل الدخول</Submit>
      <p className="text-center text-sm text-ink-soft">
        ليس لديك حساب؟{" "}
        <Link href="/signup" className="font-semibold text-brand hover:underline">
          أنشئ حساباً
        </Link>
      </p>
    </form>
  );
}
