import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import SignupFlow from "@/components/auth/SignupFlow";

export const metadata: Metadata = { title: `إنشاء حساب — ${brand.nameAr}` };

export default function Page() {
  return (
    <Shell>
      <h1 className="mb-2 text-center font-display text-3xl font-bold text-ink">إنشاء حساب</h1>
      <p className="mb-8 text-center text-ink-soft">اختر نوع حسابك</p>
      <SignupFlow />
    </Shell>
  );
}
