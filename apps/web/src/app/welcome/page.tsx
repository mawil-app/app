import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import WelcomeForm from "./WelcomeForm";

export const metadata: Metadata = { title: `مرحباً بك — ${brand.nameAr}` };

export default function Page() {
  return (
    <Shell width="max-w-2xl">
      <WelcomeForm />
    </Shell>
  );
}
