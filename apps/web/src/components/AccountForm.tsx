"use client";

import Link from "next/link";
import { useState } from "react";
import { cities, countries, services } from "@mawil/shared";
import { IconLawyer, IconSearch } from "./icons/MawilIcons";

export type AccountType = "individual" | "professional";

const inputCls =
  "w-full rounded-xl border border-ink/10 bg-bg-2 px-4 py-3 text-ink placeholder:text-ink-dim transition focus:border-brand/50 focus:ring-4 focus:ring-lav/25 focus:outline-none";

/** نماذج الحساب: فردي أو مهني. التسجيل لم يُفتح بعد، فالزر معطّل برسالة واضحة. */
export default function AccountForm({ kind, initialType }: { kind: "login" | "signup"; initialType: AccountType }) {
  const [type, setType] = useState<AccountType>(initialType);
  const [country, setCountry] = useState("sa");

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative grid grid-cols-2 rounded-2xl bg-ivory p-1.5 ring-1 ring-ink/5">
        <span
          className="absolute inset-y-1.5 w-[calc(50%-0.375rem)] rounded-xl bg-bg-2 shadow-sm ring-1 ring-ink/5 transition-[inset-inline-start] duration-300"
          style={{ insetInlineStart: type === "individual" ? "0.375rem" : "50%" }}
        />
        {(
          [
            ["individual", "حساب فردي", IconSearch],
            ["professional", "حساب مهني", IconLawyer],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setType(id)}
            className={`relative z-10 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
              type === id ? "text-brand" : "text-ink-dim"
            }`}
          >
            <Icon className="size-5" />
            {label}
          </button>
        ))}
      </div>
      <p key={type} className="fade-up mt-3 text-center text-sm text-ink-soft">
        {type === "individual"
          ? "للأفراد والمنشآت: ابحث في الأنظمة واطلب الخدمات القانونية."
          : "للمحامين والمترجمين والمحكّمين والمكاتب: اعرض خدماتك واستقبل الطلبات."}
      </p>

      <form onSubmit={(e) => e.preventDefault()} className="mt-6 space-y-3">
        {kind === "signup" && <input className={inputCls} placeholder="الاسم الكامل" autoComplete="name" />}
        <input className={inputCls} type="email" placeholder="البريد الإلكتروني" autoComplete="email" dir="rtl" />
        <input
          className={inputCls}
          type="password"
          placeholder="كلمة المرور"
          autoComplete={kind === "signup" ? "new-password" : "current-password"}
        />
        {kind === "signup" && type === "professional" && (
          <div key="pro" className="fade-up space-y-3">
            <select className={inputCls} defaultValue="">
              <option value="" disabled>
                نوع الخدمة
              </option>
              {services.map((s) => (
                <option key={s.kind}>{s.titleAr}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select className={inputCls} value={country} onChange={(e) => setCountry(e.target.value)}>
                {countries.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.nameAr}
                  </option>
                ))}
              </select>
              <select className={inputCls} defaultValue="">
                <option value="" disabled>
                  المدينة
                </option>
                {cities[country].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <input className={inputCls} placeholder="رقم الترخيص المهني" />
          </div>
        )}
        <button
          type="submit"
          disabled
          className="w-full rounded-xl bg-brand py-3 font-semibold text-ivory disabled:cursor-not-allowed disabled:opacity-60"
        >
          {kind === "login" ? "تسجيل الدخول" : type === "professional" ? "تقديم طلب الانضمام" : "إنشاء الحساب"}
        </button>
        <p className="rounded-xl bg-lav/15 px-4 py-3 text-center text-sm leading-6 text-ink-soft">
          الحسابات تُفتح قريباً. يمكنك الآن استخدام المكتبة والبحث الذكي دون تسجيل.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        {kind === "login" ? (
          <>
            ليس لديك حساب؟{" "}
            <Link href={type === "professional" ? "/join" : "/signup"} className="font-semibold text-brand">
              أنشئ حساباً
            </Link>
          </>
        ) : (
          <>
            لديك حساب؟{" "}
            <Link href="/login" className="font-semibold text-brand">
              سجّل الدخول
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
