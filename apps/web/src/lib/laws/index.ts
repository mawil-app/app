import "server-only";
import labor from "../../../data/laws/labor.json";
import companies from "../../../data/laws/companies.json";
import moj from "../../../data/laws/moj.json";
import qadha from "../../../data/laws/qadha.json";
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
    (qadha.laws as Omit<LawMeta, "source">[]).map((l) => [l.id, { ...l, source: "qadha" as const }]),
  ),
  // نصوص وزارة العدل الرسمية مقدّمة عند التكرار
  ...Object.fromEntries(
    (moj.laws as Omit<LawMeta, "source">[]).map((l) => [l.id, { ...l, source: "moj" as const }]),
  ),
};

export function articleLabel(a: LawArticle): string {
  return label(a, LAWS[a.lawId] ?? { titleAr: a.lawId });
}

const mojIds = new Set(moj.laws.map((l) => l.id));

let index: LawIndex | null = null;

/** فهرس البحث (يُبنى مرة واحدة لكل عملية خادم) */
export function getLawIndex(): LawIndex {
  if (!index) {
    index = new LawIndex([
      ...(labor as LawArticle[]),
      ...(companies as LawArticle[]),
      ...(moj.articles as LawArticle[]),
      ...(qadha.articles as LawArticle[]).filter((a) => !mojIds.has(a.lawId)),
    ]);
  }
  return index;
}

/** مواد نظام واحد بترتيبها في المصدر (للمكتبة) */
export function lawArticles(id: LawId): LawArticle[] {
  const meta = LAWS[id];
  if (!meta) return [];
  if (id === "labor") return labor as LawArticle[];
  if (id === "companies") return companies as LawArticle[];
  const pool = (meta.source === "moj" ? moj.articles : qadha.articles) as LawArticle[];
  return pool.filter((a) => a.lawId === id);
}

/** تصنيف عرض موحّد للمكتبة */
export function lawGroup(meta: LawMeta): string {
  return meta.category?.trim() || "أنظمة أخرى";
}
