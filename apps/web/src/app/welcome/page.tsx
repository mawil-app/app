import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import WelcomeFlow from "./WelcomeFlow";

export const metadata: Metadata = { title: `لنتعرّف عليك — ${brand.nameAr}` };

export default function Page() {
  return (
    <Shell width="max-w-2xl">
      <WelcomeFlow />
    </Shell>
  );
}
