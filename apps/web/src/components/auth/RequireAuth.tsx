"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

/** يعرض المحتوى للمسجّلين فقط، ويدعو غيرهم لتسجيل الدخول */
export default function RequireAuth({
  children,
  title = "سجّل دخولك للمتابعة",
  body = "هذه المساحة خاصة بأصحاب الحسابات.",
}: {
  children: React.ReactNode;
  title?: string;
  body?: string;
}) {
  const { enabled, ready, user, profile } = useAuth();
  const path = usePathname();
  if (!ready) {
    return (
      <div className="flex justify-center py-24 text-brand">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  }
  if (!enabled) return <AccountsSoon />;
  if (!user) {
    return (
      <div className="fade-up mx-auto max-w-md py-20 text-center">
        <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
        <p className="mt-2 leading-7 text-ink-soft">{body}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href={`/login?next=${encodeURIComponent(path)}`}
            className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-ivory hover:bg-brand-lo"
          >
            تسجيل الدخول
          </Link>
          <Link href="/signup" className="rounded-xl border border-ink/10 bg-bg-2 px-5 py-2.5 text-ink-soft hover:text-ink">
            إنشاء حساب
          </Link>
        </div>
      </div>
    );
  }
  if (profile?.suspended) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h2 className="font-display text-2xl font-semibold text-ink">الحساب معلّق مؤقتاً</h2>
        <p className="mt-2 leading-7 text-ink-soft">أوقفت إدارة موئل هذا الحساب. للاستفسار تواصل مع فريق موئل.</p>
      </div>
    );
  }
  return <>{children}</>;
}

export function AccountsSoon() {
  return (
    <div className="mx-auto max-w-md rounded-2xl bg-ivory px-6 py-10 text-center">
      <h2 className="font-display text-xl font-semibold text-ink">الحسابات قيد التفعيل</h2>
      <p className="mt-2 text-sm leading-7 text-ink-soft">نربط قاعدة البيانات الآن، وتُفتح الحسابات خلال وقت قصير.</p>
    </div>
  );
}
