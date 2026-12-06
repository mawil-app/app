import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import AccountForm from "@/components/AccountForm";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = { title: `إنشاء حساب — ${brand.nameAr}` };

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 px-5 py-12">
        <h1 className="mb-8 text-center font-display text-3xl font-bold text-ink">إنشاء حساب</h1>
        <AccountForm kind="signup" initialType="individual" />
      </main>
      <SiteFooter />
    </>
  );
}
