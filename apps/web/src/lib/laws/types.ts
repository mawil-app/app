/** وحدة نصية قابلة للاستشهاد: مادة نظام أو مادة لائحة */
export interface LawArticle {
  /** معرّف ثابت، مثل: labor-law-80 أو companies-reg-5 */
  id: string;
  lawId: LawId;
  kind: "law" | "regulation";
  /** رقم المادة (إن أمكن استخراجه) */
  number: number | null;
  /** رقم المادة للعرض، مثل: (80) أو (11 مكرر) */
  numberLabel: string;
  /** اسم اللائحة لمواد اللوائح (قد تكون أكثر من لائحة للنظام الواحد) */
  sourceTitle: string | null;
  title: string;
  /** الباب أو الفصل */
  section: string;
  text: string;
  /** رقم الصفحة في ملف المصدر */
  page: number;
}

export type LawId = "labor" | "companies";

export interface LawMeta {
  id: LawId;
  titleAr: string;
  regulationTitleAr: string;
  sourceNote: string;
}

export const LAWS: Record<LawId, LawMeta> = {
  labor: {
    id: "labor",
    titleAr: "نظام العمل",
    regulationTitleAr: "اللائحة التنفيذية لنظام العمل",
    sourceNote: "نسخة الجمعية العلمية القضائية السعودية (قضاء) الممزوجة باللوائح",
  },
  companies: {
    id: "companies",
    titleAr: "نظام الشركات",
    regulationTitleAr: "اللائحة التنفيذية لنظام الشركات",
    sourceNote: "نسخة الجمعية العلمية القضائية السعودية (قضاء) الممزوجة باللوائح",
  },
};

export function articleLabel(
  a: Pick<LawArticle, "lawId" | "kind" | "numberLabel" | "sourceTitle">,
): string {
  const meta = LAWS[a.lawId];
  const source = a.kind === "law" ? meta.titleAr : (a.sourceTitle ?? meta.regulationTitleAr);
  return `${source} — المادة ${a.numberLabel}`;
}
