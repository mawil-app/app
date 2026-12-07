/** «اسأل موئل»: أنواع مشتركة بين الخادم والموقع والتطبيق */

export interface CitedArticle {
  id: string;
  label: string;
  title: string;
  text: string;
  page: number;
  /** معرّف النظام لفتحه في المكتبة */
  lawId?: string;
  /** اسم الجهة المصدر */
  sourceAr?: string;
  /** رابط المصدر الرسمي إن وُجد */
  sourceUrl?: string;
  amended?: boolean;
  /** رابط داخلي لفتح النص في موئل (لغير مواد الأنظمة، مثل قرارات أم القرى) */
  href?: string;
}

export type AskEvent =
  | { type: "status"; text: string }
  | { type: "answer"; text: string; articles: CitedArticle[] }
  | { type: "error"; message: string };

export interface AskTurn {
  role: "user" | "assistant";
  content: string;
}

/** أسئلة مقترحة تظهر في شاشة «اسأل موئل» */
export const askSuggestions: readonly string[] = [
  "كم مدة الإجازة السنوية للعامل؟",
  "كيف تُحسب مكافأة نهاية الخدمة إذا استقال العامل؟",
  "ما الحد الأدنى لعدد الشركاء في الشركة ذات المسؤولية المحدودة؟",
  "متى يجوز لصاحب العمل فسخ العقد دون مكافأة؟",
  "متى يجوز فسخ العقد في نظام المعاملات المدنية؟",
  "ما شروط صحة اتفاق التحكيم؟",
  "ما مدة الحضانة ومن الأحق بها؟",
];

/** نمط الاستشهاد في نص الجواب: [[labor-law-80]] */
export const CITATION_PATTERN = /\[\[([a-z0-9-]+)\]\]/g;
