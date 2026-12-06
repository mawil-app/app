import type { Metadata } from "next";
import { Suspense } from "react";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import ProviderProfile from "./ProviderProfile";

export const metadata: Metadata = { title: `ملف مختص — ${brand.nameAr}` };

async function Load({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProviderProfile id={id} />;
}

export default function Page({ params }: PageProps<"/specialists/[id]">) {
  return (
    <Shell width="max-w-4xl">
      <Suspense fallback={<div className="shimmer h-64 rounded-3xl bg-ivory" />}>
        <Load params={params} />
      </Suspense>
    </Shell>
  );
}
