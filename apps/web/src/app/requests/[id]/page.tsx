import type { Metadata } from "next";
import { Suspense } from "react";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import RequestView from "./RequestView";

export const metadata: Metadata = { title: `طلب خدمة — ${brand.nameAr}` };

async function Load({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RequestView id={id} />;
}

export default function Page({ params }: PageProps<"/requests/[id]">) {
  return (
    <Shell width="max-w-5xl">
      <Suspense fallback={<div className="shimmer h-64 rounded-3xl bg-ivory" />}>
        <Load params={params} />
      </Suspense>
    </Shell>
  );
}
