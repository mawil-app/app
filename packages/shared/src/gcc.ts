import type { CountryCode } from "./types";

export interface Country {
  code: CountryCode;
  /** اسم ملف العلم في /flags */
  slug: string;
  nameAr: string;
  /** هل مكتبتها متاحة الآن */
  libraryReady: boolean;
  /** الإقليم: يسمح بإضافة دول خارج الخليج لاحقاً وتجميعها في الواجهة */
  region: Region;
}

export type Region = "gcc" | "mena" | "global";
export const regions: Record<Region, string> = { gcc: "دول مجلس التعاون", mena: "الشرق الأوسط وشمال أفريقيا", global: "دول أخرى" };

/** دول مجلس التعاون بالترتيب الذي يظهر في الواجهة */
export const countries: readonly Country[] = [
  { region: "gcc", code: "SA", slug: "sa", nameAr: "السعودية", libraryReady: true },
  { region: "gcc", code: "AE", slug: "ae", nameAr: "الإمارات", libraryReady: false },
  { region: "gcc", code: "KW", slug: "kw", nameAr: "الكويت", libraryReady: false },
  { region: "gcc", code: "QA", slug: "qa", nameAr: "قطر", libraryReady: false },
  { region: "gcc", code: "BH", slug: "bh", nameAr: "البحرين", libraryReady: false },
  { region: "gcc", code: "OM", slug: "om", nameAr: "عُمان", libraryReady: false },
];

/** المدن الرئيسة لكل دولة (لتحديد مكان تقديم الخدمة) */
export const cities: Record<string, readonly string[]> = {
  sa: ["الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام", "الخبر", "أبها", "تبوك", "بريدة"],
  ae: ["أبوظبي", "دبي", "الشارقة", "عجمان", "رأس الخيمة", "العين"],
  kw: ["مدينة الكويت", "حولي", "الفروانية", "الأحمدي", "الجهراء"],
  qa: ["الدوحة", "الريان", "الوكرة", "الخور"],
  bh: ["المنامة", "المحرق", "الرفاع", "مدينة عيسى"],
  om: ["مسقط", "صلالة", "صحار", "نزوى"],
};

export function countryBySlug(slug: string): Country | undefined {
  return countries.find((c) => c.slug === slug);
}

export type LibrarySection = "laws" | "circulars" | "rulings" | "research";

/** أقسام المكتبة لكل دولة */
export const librarySections: readonly { id: LibrarySection; titleAr: string; descriptionAr: string }[] = [
  { id: "laws", titleAr: "الأنظمة والتشريعات", descriptionAr: "الأنظمة واللوائح التنفيذية مادةً مادة." },
  { id: "circulars", titleAr: "القرارات والتعاميم", descriptionAr: "الأوامر والمراسيم والقرارات واللوائح المنشورة في الجريدة الرسمية." },
  { id: "rulings", titleAr: "الأحكام والمبادئ", descriptionAr: "الأحكام القضائية والمبادئ المستقرة." },
  { id: "research", titleAr: "الأبحاث والدراسات", descriptionAr: "أبحاث ودراسات قانونية محكّمة." },
];

/** رابط قسم المكتبة إن كان متاحاً لهذه الدولة، وإلا null */
export function librarySectionHref(country: string, section: LibrarySection, libraryReady: boolean): string | null {
  if (!libraryReady) return null;
  if (section === "laws") return `/library/${country}`;
  if (section === "circulars" && country === "sa") return `/library/${country}/gazette`;
  return null;
}

/** طريقتا الوصول إلى الخدمة بعد اختيارها */
export const serviceModes = [
  { id: "find", titleAr: "ابحث عن مختص", descriptionAr: "تصفّح الملفات المهنية واختر بنفسك." },
  { id: "request", titleAr: "اطلب خدمة", descriptionAr: "حدّد احتياجك واستقبل عروضاً من المختصين." },
] as const;

export type ServiceMode = (typeof serviceModes)[number]["id"] | "clause";

/** مسارات خاصة بالتحكيم بدل المسارين العامّين */
export const arbitrationModes: readonly { id: ServiceMode; titleAr: string; descriptionAr: string }[] = [
  { id: "find", titleAr: "اختر محكّماً", descriptionAr: "تصفّح ملفات المحكّمين حسب نوع النزاع والخبرة." },
  {
    id: "request",
    titleAr: "اطلب تشكيل هيئة تحكيم",
    descriptionAr: "صف النزاع واستقبل ترشيحات محكّمين أو مراكز تحكيم.",
  },
  { id: "clause", titleAr: "صياغة شرط تحكيم", descriptionAr: "اكتب شرط تحكيم سليماً لعقدك بمساعدة موئل." },
];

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
