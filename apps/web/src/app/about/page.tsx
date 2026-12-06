import type { Metadata } from "next";
import { brand } from "@mawil/shared";
import Shell from "@/components/Shell";
import { articleLabel, getLawIndex } from "@/lib/laws";
import AboutExperience from "./AboutExperience";

export const metadata: Metadata = { title: `اكتشف موئل — ${brand.nameAr}` };

export default function AboutPage() {
  // مادة حقيقية من المكتبة لعرض «تستدلّ»
  const sample = getLawIndex().search("الإجازة السنوية للعامل", { lawIds: ["labor"], limit: 1 })[0];
  return (
    <Shell width="max-w-6xl">
      <AboutExperience
        sample={
          sample
            ? { label: articleLabel(sample), title: sample.title, text: sample.text.slice(0, 260) }
            : { label: "نظام العمل — المادة (109)", title: "الإجازة السنوية", text: "يستحق العامل عن كل عام إجازة سنوية لا تقل مدتها عن واحد وعشرين يوماً…" }
        }
      />
    </Shell>
  );
}
