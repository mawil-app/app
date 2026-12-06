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
}

/** خيارات كل خدمة بعد اختيار الدولة */
export const serviceFields: Record<ProviderKind, { cityLabelAr: string; /** هل تُقدَّم عن بُعد */ remote: boolean; fields: readonly ServiceField[] }> = {
  translator: {
    cityLabelAr: "المدينة",
    remote: true,
    fields: [
      {
        id: "lang",
        labelAr: "لغة الترجمة",
        options: ["الإنجليزية", "الفرنسية", "الأردية", "الصينية", "التركية", "الإسبانية", "الألمانية"],
      },
      { id: "doc", labelAr: "نوع المستند", options: ["عقود", "أحكام قضائية", "وكالات", "شهادات ووثائق", "سجلات تجارية"] },
    ],
  },
  lawyer: {
    cityLabelAr: "المدينة",
    remote: true,
    fields: [
      {
        id: "spec",
        labelAr: "التخصص",
        options: ["تجاري وشركات", "عمالي", "أحوال شخصية", "جزائي", "عقاري", "إداري", "ملكية فكرية", "تنفيذ"],
      },
    ],
  },
  formation: {
    cityLabelAr: "مقر الكيان",
    remote: true,
    fields: [
      {
        id: "entity",
        labelAr: "نوع الكيان",
        options: ["ذات مسؤولية محدودة", "مساهمة مبسطة", "مؤسسة فردية", "فرع شركة أجنبية", "شركة مهنية"],
      },
    ],
  },
  arbitrator: {
    cityLabelAr: "مقر التحكيم",
    remote: true,
    fields: [
      {
        id: "dispute",
        labelAr: "نوع النزاع",
        options: ["تجاري", "إنشاءات ومقاولات", "عقود حكومية", "شراكات", "عقار", "تقنية", "بحري"],
      },
      { id: "kind", labelAr: "نوع التحكيم", options: ["مؤسسي (عبر مركز تحكيم)", "حر (خاص)", "لم أقرر بعد"] },
    ],
  },
};
