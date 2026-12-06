import type { ProviderKind } from "./types";

export interface ServiceInfo {
  kind: ProviderKind;
  titleAr: string;
  descriptionAr: string;
  /** الخدمات الثلاث البارزة */
  featured: boolean;
}

/** «لِمَن يُستعانُ به» — بالترتيب الذي يظهر في الواجهة */
export const services: readonly ServiceInfo[] = [
  {
    kind: "lawyer",
    titleAr: "المحاماة والاستشارات",
    descriptionAr: "محامون ومستشارون موثّقون للاستشارة والترافع وصياغة العقود.",
    featured: true,
  },
  {
    kind: "translator",
    titleAr: "الترجمة القانونية",
    descriptionAr: "ترجمة معتمدة للعقود والأحكام والوكالات من مكاتب مرخصة.",
    featured: true,
  },
  {
    kind: "arbitrator",
    titleAr: "التحكيم",
    descriptionAr: "محكّمون ومراكز تحكيم حسب نوع النزاع، وصياغة شرط التحكيم لعقودك.",
    featured: true,
  },
  {
    kind: "formation",
    titleAr: "تأسيس الشركات",
    descriptionAr: "اعرف نوع الكيان والجهات والتكلفة، وأسّس عبر مكاتب معتمدة.",
    featured: false,
  },
];

/** حقل يتكيّف مع طبيعة الخدمة (التخصص، نوع النزاع، اللغة…) */
export interface ServiceField {
  id: string;
  labelAr: string;
  options: readonly string[];
  /** اختيار أكثر من قيمة */
  multi?: boolean;
  /** إضافة «لست متأكداً» */
  unsure?: boolean;
}

export const UNSURE = "لست متأكداً";
export const ALL_CITIES = "جميع المدن";

export interface ServiceConfig {
  /** عنوان اختيار الدولة لهذه الخدمة */
  countryLabelAr: string;
  /** المدينة اختيارية؛ null إن لم تكن ذات صلة */
  cityLabelAr: string | null;
  fields: readonly ServiceField[];
}

const LANGS = ["العربية", "الإنجليزية", "الفرنسية", "الأردية", "الصينية", "التركية", "الإسبانية", "الألمانية", "الهندية"];
const EXPERIENCE = ["أقل من ٥ سنوات", "من ٥ إلى ١٠ سنوات", "أكثر من ١٠ سنوات"];

export const lawyerSpecialties = [
  "تجاري وشركات", "عمالي", "أحوال شخصية", "جزائي", "عقاري", "إداري", "ملكية فكرية", "تنفيذ", "مصرفي وتمويل", "تقنية وبيانات",
];
export const arbitrationDisputes = ["تجاري", "إنشاءات ومقاولات", "عقود حكومية", "شراكات", "عقار", "تقنية", "بحري", "طاقة"];

/** الحقول والفلاتر الخاصة بكل خدمة (لا تتشارك الخدمات الحقول نفسها) */
export const serviceFields: Record<ProviderKind, ServiceConfig> = {
  lawyer: {
    countryLabelAr: "الدولة",
    cityLabelAr: "المدينة",
    fields: [
      { id: "spec", labelAr: "التخصص القانوني", options: lawyerSpecialties, multi: true, unsure: true },
      {
        id: "type",
        labelAr: "نوع الخدمة",
        options: ["استشارة", "صياغة عقد", "مراجعة عقد", "ترافع وتمثيل", "تحصيل وتنفيذ", "إبداء رأي قانوني"],
        multi: true,
        unsure: true,
      },
      { id: "exp", labelAr: "الخبرة", options: EXPERIENCE },
      { id: "lang", labelAr: "اللغة", options: LANGS.slice(0, 5), multi: true },
      { id: "license", labelAr: "الترخيص المهني", options: ["مرخّص ومُتحقَّق منه"] },
    ],
  },
  translator: {
    countryLabelAr: "دولة استخدام المستند",
    cityLabelAr: null,
    fields: [
      { id: "from", labelAr: "اللغة الأصلية", options: LANGS },
      { id: "to", labelAr: "اللغة المطلوبة", options: LANGS },
      {
        id: "doc",
        labelAr: "نوع المستند",
        options: ["عقود", "أحكام قضائية", "وكالات", "شهادات ووثائق", "سجلات تجارية", "مذكرات ولوائح"],
        multi: true,
      },
      { id: "cert", labelAr: "متطلبات الاعتماد", options: ["ترجمة معتمدة", "غير معتمدة"], unsure: true },
      { id: "due", labelAr: "موعد التسليم", options: ["خلال ٢٤ ساعة", "خلال ٣ أيام", "خلال أسبوع", "مرن"] },
    ],
  },
  arbitrator: {
    countryLabelAr: "النطاق القانوني (الدولة)",
    cityLabelAr: "مقر التحكيم",
    fields: [
      { id: "dispute", labelAr: "نوع المنازعة", options: arbitrationDisputes, multi: true, unsure: true },
      { id: "spec", labelAr: "التخصص", options: ["قانوني", "هندسي", "مالي ومحاسبي", "تقني"], multi: true, unsure: true },
      { id: "exp", labelAr: "الخبرة", options: EXPERIENCE },
      { id: "lang", labelAr: "لغة التحكيم", options: LANGS.slice(0, 3), multi: true },
      {
        id: "inst",
        labelAr: "المؤسسة التحكيمية",
        options: [
          "المركز السعودي للتحكيم التجاري",
          "مركز التحكيم التجاري لدول مجلس التعاون",
          "مركز دبي للتحكيم الدولي",
          "مركز قطر الدولي للتوفيق والتحكيم",
          "تحكيم حر (خاص)",
        ],
        unsure: true,
      },
    ],
  },
  formation: {
    countryLabelAr: "دولة التأسيس",
    cityLabelAr: "مقر الكيان",
    fields: [
      { id: "investor", labelAr: "نوع المستثمر", options: ["مواطن", "مستثمر خليجي", "مستثمر أجنبي", "شركة قائمة"] },
      { id: "activity", labelAr: "النشاط التجاري", options: ["تجاري", "صناعي", "خدمي", "تقني", "مهني", "عقاري"], unsure: true },
      {
        id: "entity",
        labelAr: "نوع الكيان",
        options: ["ذات مسؤولية محدودة", "مساهمة مبسطة", "مؤسسة فردية", "فرع شركة أجنبية", "شركة مهنية"],
        unsure: true,
      },
      {
        id: "needs",
        labelAr: "الخدمات المطلوبة",
        options: ["حجز الاسم التجاري", "السجل التجاري", "عقد التأسيس", "الترخيص الاستثماري", "التسجيل الضريبي", "فتح حساب بنكي"],
        multi: true,
      },
    ],
  },
};

/** حقول التسجيل المهني لكل نوع مقدم خدمة */
export const providerKinds: readonly { kind: ProviderKind; titleAr: string; orgAr: string; licenseAr: string }[] = [
  { kind: "lawyer", titleAr: "محامٍ أو مكتب محاماة", orgAr: "مكتب محاماة", licenseAr: "رقم رخصة المحاماة" },
  { kind: "translator", titleAr: "مترجم قانوني أو مكتب ترجمة", orgAr: "مكتب ترجمة", licenseAr: "رقم ترخيص الترجمة" },
  { kind: "arbitrator", titleAr: "محكّم", orgAr: "مركز تحكيم", licenseAr: "رقم القيد في قائمة المحكّمين" },
  { kind: "formation", titleAr: "مقدم خدمات تأسيس الشركات", orgAr: "منشأة", licenseAr: "رقم السجل أو الترخيص" },
];

/** التخصصات التي يختار منها المختص عند التسجيل */
export const providerSpecialties: Record<ProviderKind, readonly string[]> = {
  lawyer: lawyerSpecialties,
  translator: ["عقود", "أحكام قضائية", "وكالات", "شهادات ووثائق", "سجلات تجارية", "براءات اختراع"],
  arbitrator: arbitrationDisputes,
  formation: ["شركات محلية", "استثمار أجنبي", "شركات مهنية", "فروع شركات", "إعادة هيكلة"],
};

export const LANGUAGES = LANGS;
