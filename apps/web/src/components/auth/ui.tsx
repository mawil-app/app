"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";

export function Field({
  label,
  hint,
  className = "",
  ...p
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const [show, setShow] = useState(false);
  const isPw = p.type === "password";
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      <span className="relative block">
        <input
          {...p}
          type={isPw && show ? "text" : p.type}
          className="w-full rounded-xl border border-ink/12 bg-bg px-4 py-3 text-ink transition placeholder:text-ink-dim focus:border-brand/50 focus:bg-bg-2 focus:outline-none focus:ring-4 focus:ring-lav/20"
        />
        {isPw && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            className="absolute inset-y-0 end-3 my-auto h-fit text-ink-dim hover:text-ink"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </span>
      {hint && <span className="mt-1 block text-xs text-ink-dim">{hint}</span>}
    </label>
  );
}

export function TextArea({
  label,
  hint,
  ...p
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      <textarea
        rows={4}
        {...p}
        className="w-full resize-y rounded-xl border border-ink/12 bg-bg px-4 py-3 leading-7 text-ink transition placeholder:text-ink-dim focus:border-brand/50 focus:bg-bg-2 focus:outline-none focus:ring-4 focus:ring-lav/20"
      />
      {hint && <span className="mt-1 block text-xs text-ink-dim">{hint}</span>}
    </label>
  );
}

export function Submit({ busy, children, className = "" }: { busy?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <button
      disabled={busy}
      className={`flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-semibold text-ivory transition hover:bg-brand-lo active:scale-[0.99] disabled:opacity-60 ${className}`}
    >
      {busy && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Notice({ tone = "error", children }: { tone?: "error" | "ok" | "info"; children: React.ReactNode }) {
  const c = {
    error: "bg-red-50 text-red-800 ring-red-200",
    ok: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    info: "bg-ivory text-ink-soft ring-ink/5",
  }[tone];
  return <div className={`pop rounded-xl px-4 py-3 text-sm leading-6 ring-1 ${c}`}>{children}</div>;
}

/** ترجمة رسائل الخطأ الشائعة */
export function arError(message: string | undefined): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login")) return "البريد أو كلمة المرور غير صحيحة.";
  if (m.includes("email not confirmed")) return "لم يُؤكَّد البريد بعد. افتح رسالة التحقق في بريدك.";
  if (m.includes("already registered") || m.includes("already been registered")) return "هذا البريد مسجّل مسبقاً. سجّل الدخول أو استعد كلمة المرور.";
  if (m.includes("password should be") || m.includes("weak")) return "كلمة المرور ضعيفة: ٨ أحرف على الأقل، ويفضّل أن تجمع حروفاً وأرقاماً.";
  if (m.includes("rate limit") || m.includes("security purposes")) return "محاولات كثيرة خلال وقت قصير. انتظر دقيقة ثم أعد المحاولة.";
  if (m.includes("same password") || m.includes("different from the old")) return "اختر كلمة مرور مختلفة عن السابقة.";
  if (m.includes("invalid totp") || m.includes("invalid code")) return "الرمز غير صحيح أو انتهت صلاحيته.";
  return "تعذّر إتمام العملية. حاول مرة أخرى.";
}

export const origin = () => (typeof window === "undefined" ? "" : window.location.origin);
export const nextParam = (fallback: string) => {
  if (typeof window === "undefined") return fallback;
  const n = new URLSearchParams(window.location.search).get("next");
  return n && n.startsWith("/") && !n.startsWith("//") ? n : fallback;
};
