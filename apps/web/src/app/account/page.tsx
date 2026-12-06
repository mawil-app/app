import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import AccountSettings from "./AccountSettings";

export const metadata: Metadata = { title: `حسابي — ${brand.nameAr}` };

export default function Page() {
  return (
    <Shell width="max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-ink">حسابي</h1>
      <AccountSettings />
    </Shell>
  );
}
