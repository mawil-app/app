import "server-only";
import labor from "../../../data/laws/labor.json";
import companies from "../../../data/laws/companies.json";
import moj from "../../../data/laws/moj.json";
import { LawIndex } from "./search";
import { articleLabel as label, type LawArticle, type LawId, type LawMeta } from "./types";

export * from "./types";

const QADHA_NOTE = "نسخة الجمعية العلمية القضائية السعودية (قضاء) الممزوجة باللوائح";

/** فهرس الأنظمة المتاحة لموئل */
export const LAWS: Record<LawId, LawMeta> = {
  labor: {
    id: "labor",
    titleAr: "نظام العمل",
    type: "نظام",
    category: "العمل",
    regulationTitleAr: "اللائحة التنفيذية لنظام العمل",
    summary: `نظام العمل ولائحته التنفيذية. ${QADHA_NOTE}`,
    source: "qadha",
    articles: (labor as LawArticle[]).length,
  },
  companies: {
    id: "companies",
    titleAr: "نظام الشركات",
    type: "نظام",
    category: "التجارة",
    regulationTitleAr: "اللائحة التنفيذية لنظام الشركات",
    summary: `نظام الشركات ولائحتاه التنفيذيتان. ${QADHA_NOTE}`,
    source: "qadha",
    articles: (companies as LawArticle[]).length,
  },
  ...Object.fromEntries(
    (moj.laws as Omit<LawMeta, "source">[]).map((l) => [l.id, { ...l, source: "moj" as const }]),
  ),
};

export function articleLabel(a: LawArticle): string {
  return label(a, LAWS[a.lawId] ?? { titleAr: a.lawId });
}

let index: LawIndex | null = null;

/** فهرس البحث (يُبنى مرة واحدة لكل عملية خادم) */
export function getLawIndex(): LawIndex {
  if (!index) {
    index = new LawIndex([
      ...(labor as LawArticle[]),
      ...(companies as LawArticle[]),
      ...(moj.articles as LawArticle[]),
    ]);
  }
  return index;
}
