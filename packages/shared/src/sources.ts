/** مصادر النصوص المعتمدة في موئل (تُعرض بجانب النصوص والإجابات وفي صفحة «المصادر والمنهجية») */
export interface LegalSource {
  id: "moj" | "qadha";
  nameAr: string;
  shortAr: string;
  descriptionAr: string;
  url: string;
  country: string;
}

export const legalSources: readonly LegalSource[] = [
  {
    id: "moj",
    nameAr: "البوابة القانونية لوزارة العدل",
    shortAr: "وزارة العدل",
    descriptionAr: "النصوص الرسمية للأنظمة السعودية كما تنشرها وزارة العدل، نصاً رقمياً.",
    url: "https://laws.moj.gov.sa",
    country: "sa",
  },
  {
    id: "qadha",
    nameAr: "الجمعية العلمية القضائية السعودية (قضاء)",
    shortAr: "قضاء",
    descriptionAr: "إصدارات تجمع النظام بلوائحه التنفيذية في موضع واحد، مستخرجة آلياً من ملفات مصوّرة.",
    url: "https://qadha.org.sa",
    country: "sa",
  },
];

export function sourceById(id: string): LegalSource | undefined {
  return legalSources.find((s) => s.id === id);
}
