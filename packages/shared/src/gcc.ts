import type { CountryCode } from "./types";

export interface Country {
  code: CountryCode;
  /** اسم ملف العلم في /flags */
  slug: string;
  nameAr: string;
  /** هل مكتبتها متاحة الآن */
  libraryReady: boolean;
}

/** دول مجلس التعاون بالترتيب الذي يظهر في الواجهة */
export const countries: readonly Country[] = [
  { code: "SA", slug: "sa", nameAr: "السعودية", libraryReady: true },
  { code: "AE", slug: "ae", nameAr: "الإمارات", libraryReady: false },
  { code: "KW", slug: "kw", nameAr: "الكويت", libraryReady: false },
  { code: "QA", slug: "qa", nameAr: "قطر", libraryReady: false },
  { code: "BH", slug: "bh", nameAr: "البحرين", libraryReady: false },
  { code: "OM", slug: "om", nameAr: "عُمان", libraryReady: false },
];

export function countryBySlug(slug: string): Country | undefined {
  return countries.find((c) => c.slug === slug);
}

export type LibrarySection = "laws" | "circulars" | "rulings" | "research";

/** أقسام المكتبة لكل دولة */
export const librarySections: readonly { id: LibrarySection; titleAr: string; descriptionAr: string }[] = [
  { id: "laws", titleAr: "الأنظمة والتشريعات", descriptionAr: "الأنظمة واللوائح التنفيذية مادةً مادة." },
  { id: "circulars", titleAr: "التعاميم", descriptionAr: "التعاميم والقرارات الصادرة من الجهات." },
  { id: "rulings", titleAr: "الأحكام والمبادئ", descriptionAr: "الأحكام القضائية والمبادئ المستقرة." },
  { id: "research", titleAr: "الأبحاث والدراسات", descriptionAr: "أبحاث ودراسات قانونية محكّمة." },
];

/** طريقتا الوصول إلى الخدمة بعد اختيارها */
export const serviceModes = [
  { id: "find", titleAr: "ابحث عن مختص", descriptionAr: "تصفّح الملفات المهنية واختر بنفسك." },
  { id: "request", titleAr: "اطلب خدمة", descriptionAr: "حدّد احتياجك واستقبل عروضاً من المختصين." },
] as const;

export type ServiceMode = (typeof serviceModes)[number]["id"];

/** شرائح المقدمة التعريفية عند أول استخدام */
export const onboardingSlides = [
  {
    titleAr: "ابحث واستدل",
    bodyAr: "بحث قانوني بالذكاء الاصطناعي يستند إلى المصادر القانونية ويتيح الرجوع إليها.",
  },
  {
    titleAr: "المعرفة في متناولك",
    bodyAr: "تصفّح الأنظمة والتشريعات والأحكام والأبحاث في دول مجلس التعاون.",
  },
  {
    titleAr: "الخبرة حين تحتاجها",
    bodyAr: "تواصل مع المحامين والمترجمين والمحكّمين.",
  },
] as const;

/** ألوان الهوية المعتمدة */
export const palette = {
  ink: "#1E2648",
  indigo: "#34477F",
  mauve: "#8C84A6",
  lavender: "#B7ADD0",
  ivory: "#F7F1E6",
  paper: "#FCFBF8",
} as const;
