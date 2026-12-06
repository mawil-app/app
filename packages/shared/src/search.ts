/** البحث الذكي: أنماط البحث والنطاقات القانونية والاقتراحات */

export type SearchMode = "search" | "analyze" | "compare";

export const searchModes: readonly {
  id: SearchMode;
  titleAr: string;
  hintAr: string;
  placeholderAr: string;
  suggestions: readonly string[];
}[] = [
  {
    id: "search",
    titleAr: "بحث قانوني",
    hintAr: "إجابة من نصوص الأنظمة مع المواد المستشهد بها.",
    placeholderAr: "اسأل عن حكم أو حق أو إجراء…",
    suggestions: [
      "كم مدة الإجازة السنوية للعامل؟",
      "متى يجوز فسخ العقد في نظام المعاملات المدنية؟",
      "ما شروط صحة اتفاق التحكيم؟",
      "ما الحد الأدنى لعدد الشركاء في الشركة ذات المسؤولية المحدودة؟",
      "ما مدة الحضانة ومن الأحق بها؟",
    ],
  },
  {
    id: "analyze",
    titleAr: "تحليل مستند",
    hintAr: "أرفق عقداً أو حكماً أو خطاباً، واحصل على قراءة نظامية له.",
    placeholderAr: "ماذا تريد أن تعرف عن المستند؟",
    suggestions: [
      "راجع بنود هذا العقد ووضّح ما يخالف نظام العمل",
      "لخّص هذا الحكم واذكر المواد التي استند إليها",
      "ما المخاطر النظامية في هذا العقد على الطرف الأول؟",
      "هل شرط التحكيم في هذا العقد صحيح؟",
    ],
  },
  {
    id: "compare",
    titleAr: "مقارنة تشريعية",
    hintAr: "قارن بين نظامين أو بين نص قديم وجديد أو بين حكمين.",
    placeholderAr: "ما الذي تريد المقارنة بينه؟",
    suggestions: [
      "قارن بين فسخ العقد في نظام العمل ونظام المعاملات المدنية",
      "الفرق بين الشركة ذات المسؤولية المحدودة والمساهمة المبسطة",
      "قارن بين التحكيم والصلح في تسوية المنازعات",
      "الفرق بين الإثبات بالكتابة والإثبات بالشهادة",
    ],
  },
];

/** النطاق القانوني: يوجّه البحث إلى مجال بعينه */
export const legalScopes: readonly { id: string; titleAr: string }[] = [
  { id: "all", titleAr: "كل المجالات" },
  { id: "labor", titleAr: "العمل والتوظيف" },
  { id: "commercial", titleAr: "الشركات والتجارة" },
  { id: "civil", titleAr: "المعاملات المدنية والإثبات" },
  { id: "personal", titleAr: "الأحوال الشخصية" },
  { id: "disputes", titleAr: "التقاضي والتحكيم والتنفيذ" },
  { id: "criminal", titleAr: "الجزائي" },
  { id: "realestate", titleAr: "العقار" },
  { id: "tax", titleAr: "الزكاة والضرائب" },
];

export interface AskAttachment {
  name: string;
  mediaType: "application/pdf" | "text/plain";
  /** PDF: base64، والنص: نص عادي */
  data: string;
}

export interface AskOptions {
  mode: SearchMode;
  scope: string;
  country: string;
}

/** أقصى حجم للمرفق قبل الترميز */
export const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024;
