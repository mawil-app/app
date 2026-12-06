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
    kind: "translator",
    titleAr: "الترجمة القانونية",
    descriptionAr: "ترجمة معتمدة للعقود والأحكام والوكالات من مكاتب مرخصة.",
    featured: true,
  },
  {
    kind: "arbitrator",
    titleAr: "التحكيم",
    descriptionAr: "محكّمون حسب التخصص، ومنشئ شرط التحكيم لعقودك.",
    featured: true,
  },
  {
    kind: "formation",
    titleAr: "تأسيس الشركات",
    descriptionAr: "اعرف نوع الكيان والجهات والتكلفة، وأسّس عبر مكاتب معتمدة.",
    featured: true,
  },
  {
    kind: "lawyer",
    titleAr: "المحامون",
    descriptionAr: "استشارات مع محامين موثّقين بالمحادثة أو المكالمة.",
    featured: false,
  },
];
