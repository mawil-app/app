import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import Messenger from "./Messenger";

export const metadata: Metadata = { title: `المراسلات — ${brand.nameAr}` };

export default function Page() {
  return (
    <Shell width="max-w-5xl">
      <Messenger />
    </Shell>
  );
}
