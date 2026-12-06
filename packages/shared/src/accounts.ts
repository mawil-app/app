/** أنواع الحسابات وخيارات التخصيص */
export type AccountType = "individual" | "professional";
export type AppRole = "user" | "admin";

export const usageOptions = [
  { id: "student", titleAr: "طالب قانون", hintAr: "أدرس الأنظمة وأراجعها" },
  { id: "researcher", titleAr: "باحث قانوني", hintAr: "أجمع النصوص والأحكام لأبحاثي" },
  { id: "practitioner", titleAr: "ممارس قانوني", hintAr: "أحتاج النص بسرعة في عملي" },
  { id: "business", titleAr: "صاحب أعمال", hintAr: "أتابع ما يخص منشأتي" },
  { id: "individual", titleAr: "فرد", hintAr: "أبحث عن حقوقي وإجراءاتي" },
  { id: "other", titleAr: "أخرى", hintAr: "" },
] as const;
export type Usage = (typeof usageOptions)[number]["id"];

export type ApplicationStatus = "draft" | "pending" | "needs_info" | "approved" | "rejected" | "suspended";

export const applicationStatus: Record<ApplicationStatus, { titleAr: string; tone: "neutral" | "wait" | "warn" | "ok" | "bad" }> = {
  draft: { titleAr: "مسودة لم تُرسل", tone: "neutral" },
  pending: { titleAr: "قيد المراجعة", tone: "wait" },
  needs_info: { titleAr: "يحتاج استكمال بيانات", tone: "warn" },
  approved: { titleAr: "معتمد", tone: "ok" },
  rejected: { titleAr: "غير معتمد", tone: "bad" },
  suspended: { titleAr: "معلّق", tone: "bad" },
};

export const requestStatus: Record<string, string> = {
  draft: "مسودة",
  open: "يستقبل العروض",
  in_progress: "قيد التنفيذ",
  completed: "مكتمل",
  cancelled: "ملغى",
};

/** «ماذا تود أن تحقق؟» — اختيار متعدد بعد التسجيل */
export const goalOptions = [
  { id: "research", titleAr: "البحث والاستدلال القانوني" },
  { id: "studies", titleAr: "إعداد الأبحاث والدراسات" },
  { id: "rights", titleAr: "فهم الأنظمة والحقوق القانونية" },
  { id: "contracts", titleAr: "تحليل العقود والمستندات" },
  { id: "specialist", titleAr: "الوصول إلى مختص قانوني" },
  { id: "legislation", titleAr: "متابعة التشريعات والتعديلات" },
  { id: "business", titleAr: "تأسيس وإدارة الأعمال" },
] as const;
export type Goal = (typeof goalOptions)[number]["id"];

/** أسئلة مقترحة في البحث الذكي بحسب الأهداف والوصف */
const goalQuestions: Record<Goal, readonly string[]> = {
  research: ["ما الأساس النظامي لمسؤولية صاحب العمل عن إصابة العامل؟", "ما الفرق بين الفسخ والإنهاء في نظام المعاملات المدنية؟"],
  studies: ["ما النصوص المنظمة للتعويض عن الضرر المعنوي؟", "كيف عالجت الأنظمة السعودية الإثبات الإلكتروني؟"],
  rights: ["ما حقوقي إذا أنهى صاحب العمل عقدي دون سبب مشروع؟", "كم مدة الإجازة السنوية للعامل؟"],
  contracts: ["ما البنود التي يجب أن يتضمنها عقد العمل؟", "متى يكون الشرط الجزائي في العقد قابلاً للتخفيض؟"],
  specialist: ["متى أحتاج إلى محامٍ في قضية عمالية؟", "ما خطوات رفع دعوى عمالية؟"],
  legislation: ["ما أبرز ما تضمنه نظام المعاملات المدنية؟", "ما المواد المعدّلة في نظام العمل؟"],
  business: ["ما أنواع الشركات في نظام الشركات؟", "ما التزامات المنشأة تجاه العامل غير السعودي؟"],
};
const usageFallback: Record<string, Goal[]> = {
  student: ["studies", "research"],
  researcher: ["studies", "legislation"],
  practitioner: ["research", "contracts"],
  business: ["business", "contracts"],
  individual: ["rights", "specialist"],
  other: ["rights", "research"],
};

export function personalQuestions(usage: string | null | undefined, goals: readonly string[] = [], max = 4): string[] {
  const picked = (goals.length ? goals : usageFallback[usage ?? ""] ?? []).filter((g): g is Goal => g in goalQuestions);
  const out: string[] = [];
  for (let i = 0; out.length < max && i < 2; i++) for (const g of picked) if (out.length < max && goalQuestions[g][i]) out.push(goalQuestions[g][i]);
  return out;
}

/** اختصارات مقترحة في الصفحة الرئيسية بحسب الأهداف */
const goalShortcuts: Record<Goal, { titleAr: string; hintAr: string; href: string }> = {
  research: { titleAr: "ابدأ بحثاً قانونياً", hintAr: "اسأل واحصل على جواب مستند إلى المواد", href: "/ask" },
  studies: { titleAr: "أنشئ مجلد بحث", hintAr: "اجمع النصوص والملاحظات في مكان واحد", href: "/workspace" },
  rights: { titleAr: "تصفّح نظام العمل", hintAr: "اعرف حقوقك من النص مباشرة", href: "/library/sa" },
  contracts: { titleAr: "حلّل عقداً أو مستنداً", hintAr: "ارفع الملف واسأل عنه", href: "/ask?mode=analyze" },
  specialist: { titleAr: "اعثر على مختص", hintAr: "محامون ومترجمون ومحكّمون", href: "/#services" },
  legislation: { titleAr: "مكتبة الأنظمة", hintAr: "النصوص النافذة وحالتها وآخر تحقق", href: "/library/sa" },
  business: { titleAr: "خدمات تأسيس الشركات", hintAr: "اطلب عروضاً من مقدمي الخدمة", href: "/services/formation/request/sa" },
};
export function personalShortcuts(usage: string | null | undefined, goals: readonly string[] = [], max = 3) {
  const picked = (goals.length ? goals : usageFallback[usage ?? ""] ?? []).filter((g): g is Goal => g in goalShortcuts);
  return picked.slice(0, max).map((g) => ({ id: g, ...goalShortcuts[g] }));
}

/** مجلدات مقترحة في «مساحتي» */
export function suggestedFolders(usage: string | null | undefined, goals: readonly string[] = []): string[] {
  const f: string[] = [];
  if (usage === "student") f.push("مقرراتي الدراسية");
  if (usage === "researcher" || goals.includes("studies")) f.push("بحثي الحالي");
  if (usage === "practitioner") f.push("قضايا قيد العمل");
  if (usage === "business" || goals.includes("business")) f.push("منشأتي");
  if (goals.includes("contracts")) f.push("عقود للمراجعة");
  if (goals.includes("rights") || usage === "individual") f.push("حقوقي");
  if (!f.length) f.push("المسؤولية المدنية");
  return [...new Set(f)].slice(0, 3);
}
