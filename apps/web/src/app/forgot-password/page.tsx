import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import { ForgotForm } from "@/components/auth/PasswordForms";

export const metadata: Metadata = { title: `استعادة كلمة المرور — ${brand.nameAr}` };

export default function Page() {
  return (
    <Shell>
      <h1 className="mb-2 text-center font-display text-3xl font-bold text-ink">استعادة كلمة المرور</h1>
      <p className="mb-8 text-center text-ink-soft">أدخل بريدك وسنرسل لك رابطاً لتعيين كلمة مرور جديدة.</p>
      <ForgotForm />
    </Shell>
  );
}
