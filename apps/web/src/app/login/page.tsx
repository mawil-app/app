import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: `تسجيل الدخول — ${brand.nameAr}` };

export default function Page() {
  return (
    <Shell>
      <h1 className="mb-8 text-center font-display text-3xl font-bold text-ink">تسجيل الدخول</h1>
      <LoginForm />
    </Shell>
  );
}
