import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import { NewPasswordForm } from "@/components/auth/PasswordForms";

export const metadata: Metadata = { title: `كلمة مرور جديدة — ${brand.nameAr}` };

export default function Page() {
  return (
    <Shell>
      <h1 className="mb-8 text-center font-display text-3xl font-bold text-ink">كلمة مرور جديدة</h1>
      <div className="flex justify-center">
        <NewPasswordForm />
      </div>
    </Shell>
  );
}
