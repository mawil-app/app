import type { Metadata } from "next";
import { Suspense } from "react";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import ProDashboard from "./ProDashboard";

export const metadata: Metadata = { title: `لوحة العمل المهنية — ${brand.nameAr}` };

export default function Page() {
  return (
    <Shell width="max-w-6xl">
      <Suspense fallback={<div className="shimmer h-96 rounded-3xl bg-ivory" />}>
        <ProDashboard />
      </Suspense>
    </Shell>
  );
}
