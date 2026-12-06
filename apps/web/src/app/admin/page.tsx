import type { Metadata } from "next";
import { Suspense } from "react";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import AdminPanel from "./AdminPanel";

export const metadata: Metadata = { title: `إدارة المنصة — ${brand.nameAr}`, robots: { index: false } };

export default function Page() {
  return (
    <Shell width="max-w-6xl">
      <Suspense fallback={<div className="shimmer h-96 rounded-3xl bg-ivory" />}>
        <AdminPanel />
      </Suspense>
    </Shell>
  );
}
