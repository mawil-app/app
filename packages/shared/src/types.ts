/** رموز دول مجلس التعاون (ISO 3166-1 alpha-2) */
export type GccCountryCode = "SA" | "AE" | "QA" | "BH" | "OM" | "KW";
/** أي دولة (ISO 3166-1 alpha-2): نبدأ بالخليج ونتوسع لاحقاً دون تغيير البنية */
export type CountryCode = GccCountryCode | (string & {});

export type ArticleStatus = "in_force" | "amended" | "repealed";

/** نظام أو قانون (مثل: نظام الشركات) */
export interface Law {
  id: string;
  country: CountryCode;
  titleAr: string;
  titleEn?: string;
  /** أداة الإصدار، مثل: مرسوم ملكي رقم (م/132) */
  issuanceAr?: string;
  issuedAt?: string;
  sourceUrl: string;
  updatedAt?: string;
}

/** مادة داخل نظام */
export interface Article {
  id: string;
  lawId: string;
  number: number;
  /** عنوان الباب أو الفصل الذي تقع فيه المادة */
  sectionAr?: string;
  textAr: string;
  textEn?: string;
  status: ArticleStatus;
}

/** أنواع مقدمي الخدمة: «لِمَن يُستعانُ به» */
export type ProviderKind = "translator" | "arbitrator" | "formation" | "lawyer";
