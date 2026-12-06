/** أنواع الحسابات وخيارات التخصيص */
export type AccountType = "individual" | "professional";
export type AppRole = "user" | "admin";

export const usageOptions = [
  { id: "individual", titleAr: "فرد", hintAr: "أبحث عن حقوقي وإجراءاتي" },
  { id: "student", titleAr: "طالب قانون", hintAr: "أدرس الأنظمة وأراجعها" },
  { id: "researcher", titleAr: "باحث قانوني", hintAr: "أجمع النصوص والأحكام لأبحاثي" },
  { id: "practitioner", titleAr: "ممارس قانوني", hintAr: "أحتاج النص بسرعة في عملي" },
  { id: "business", titleAr: "صاحب أعمال", hintAr: "أتابع ما يخص منشأتي" },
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
