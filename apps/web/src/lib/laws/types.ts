/** وحدة نصية قابلة للاستشهاد: مادة نظام أو مادة لائحة */
export interface LawArticle {
  /** معرّف ثابت، مثل: labor-law-80 أو civil-12 */
  id: string;
  lawId: LawId;
  kind: "law" | "regulation";
  /** رقم المادة (إن أمكن استخراجه) */
  number: number | null;
  /** رقم المادة للعرض، مثل: (80) أو (11 مكرر) أو 1/3 */
  numberLabel: string;
  /** اسم اللائحة لمواد اللوائح */
  sourceTitle: string | null;
  title: string;
  /** الباب أو الفصل */
  section: string;
  text: string;
  /** رقم الصفحة في ملف المصدر (0 إن لم يكن المصدر ملفاً مصوراً) */
  page: number;
  /** المادة معدّلة عن نصها الأصلي */
  amended?: boolean;
}

/** معرّف النظام، مثل: labor أو civil أو arbitration-reg */
export type LawId = string;

export interface LawMeta {
  id: LawId;
  titleAr: string;
  /** نظام، لائحة، قواعد… */
  type: string;
  category: string;
  /** اسم اللائحة الافتراضي (للأنظمة الممزوجة بلوائحها) */
  regulationTitleAr?: string;
  issuance?: string;
  summary?: string;
  source: "moj" | "qadha";
  sourceUrl?: string;
  articles: number;
}

export function articleLabel(
  a: Pick<LawArticle, "kind" | "numberLabel" | "sourceTitle">,
  law: Pick<LawMeta, "titleAr" | "regulationTitleAr">,
): string {
  const source = a.kind === "law" ? law.titleAr : (a.sourceTitle ?? law.regulationTitleAr ?? law.titleAr);
  const label = a.numberLabel.startsWith("(") || /^\d/.test(a.numberLabel) ? `المادة ${a.numberLabel}` : a.numberLabel;
  return `${source} — ${label}`;
}
