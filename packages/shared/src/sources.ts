/** مصادر النصوص المعتمدة في موئل (تُعرض بجانب النصوص والإجابات وفي صفحة «المصادر والمنهجية») */
export interface LegalSource {
  id: "moj" | "qadha";
  nameAr: string;
  shortAr: string;
  descriptionAr: string;
  url: string;
  country: string;
  /** رسمي (جهة حكومية) أو علمي (جهة علمية أو فقهية) */
  type: "official" | "scholarly";
  /** تاريخ آخر تحقق من النصوص */
  verifiedAt: string;
}

export const sourceTypeLabel = { official: "مصدر رسمي", scholarly: "مصدر علمي" } as const;

export const legalSources: readonly LegalSource[] = [
  {
    id: "moj",
    nameAr: "البوابة القانونية لوزارة العدل",
    shortAr: "وزارة العدل",
    descriptionAr: "النصوص الرسمية للأنظمة السعودية كما تنشرها وزارة العدل.",
    url: "https://laws.moj.gov.sa",
    country: "sa",
    type: "official",
    verifiedAt: "2026-12-06",
  },
  {
    id: "qadha",
    nameAr: "الجمعية العلمية القضائية السعودية (قضاء)",
    shortAr: "قضاء",
    descriptionAr: "إصدارات علمية تجمع النظام بلوائحه التنفيذية في موضع واحد.",
    url: "https://qadha.org.sa",
    country: "sa",
    type: "scholarly",
    verifiedAt: "2026-12-06",
  },
];

export function sourceById(id: string): LegalSource | undefined {
  return legalSources.find((s) => s.id === id);
}
