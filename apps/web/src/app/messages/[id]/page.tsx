import type { Metadata } from "next";
import { Suspense } from "react";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import Messenger from "../Messenger";

export const metadata: Metadata = { title: `المراسلات — ${brand.nameAr}` };

async function Load({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Messenger threadId={id} />;
}

export default function Page({ params }: PageProps<"/messages/[id]">) {
  return (
    <Shell width="max-w-5xl">
      <Suspense fallback={<div className="shimmer h-96 rounded-3xl bg-ivory" />}>
        <Load params={params} />
      </Suspense>
    </Shell>
  );
}
