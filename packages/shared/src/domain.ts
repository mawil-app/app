/**
 * نماذج البيانات للمزايا القادمة (لم تُفعّل بعد في الواجهة).
 * الغرض: أن تُبنى الميزات لاحقاً فوق شكل بيانات متفق عليه، دون إعادة هيكلة.
 * التفاصيل في docs/ARCHITECTURE.md.
 */
import type { CountryCode } from "./types";

// ───────── ١) تتبع التعديلات التشريعية ─────────

/** نسخة من نص مادة في تاريخ معيّن. المادة الحالية = آخر نسخة نافذة. */
export interface ArticleVersion {
  articleId: string;
  /** رقم تسلسلي يبدأ من ١ */
  version: number;
  textAr: string;
  /** تاريخ النفاذ (ISO) */
  effectiveFrom: string;
  effectiveTo?: string;
  /** الأداة التي أحدثت هذه النسخة */
  amendmentId?: string;
}

/** أداة تعديل (مرسوم، قرار…) قد تمس عدة مواد في عدة أنظمة */
export interface Amendment {
  id: string;
  country: CountryCode;
  instrumentAr: string;
  issuedAt: string;
  effectiveAt: string;
  sourceUrl?: string;
  changes: { articleId: string; kind: "added" | "amended" | "repealed" }[];
}

// ───────── ٢) الرصد التشريعي ─────────

/** ما يتابعه المستخدم: نظام، مادة، مجال، أو كلمات */
export type WatchTarget =
  | { kind: "law"; lawId: string }
  | { kind: "article"; articleId: string }
  | { kind: "scope"; scope: string; country: CountryCode }
  | { kind: "keywords"; query: string; country: CountryCode };

export interface Watch {
  id: string;
  userId: string;
  target: WatchTarget;
  channels: ("in_app" | "email" | "push")[];
  createdAt: string;
}

export interface Alert {
  id: string;
  watchId: string;
  kind: "amendment" | "new_law" | "new_ruling" | "new_circular";
  titleAr: string;
  /** مرجع الحدث: تعديل أو نص جديد */
  ref: { amendmentId?: string; documentId?: string };
  createdAt: string;
  readAt?: string;
}

// ───────── ٣) ربط النصوص بالأحكام والأبحاث ─────────

/** أي وثيقة في المكتبة: نص نظامي، تعميم، حكم، بحث */
export type DocumentKind = "article" | "circular" | "ruling" | "research";

export interface LegalDocumentRef {
  kind: DocumentKind;
  id: string;
}

/** علاقة موجّهة بين وثيقتين، مثل: حكم يطبّق مادة، أو بحث يشرحها */
export interface Relation {
  from: LegalDocumentRef;
  to: LegalDocumentRef;
  type: "applies" | "interprets" | "cites" | "amends" | "implements" | "conflicts";
  /** كيف أُنشئت العلاقة: يدوياً بمراجعة، أو آلياً بانتظار المراجعة */
  origin: "editorial" | "automatic";
  confidence?: number;
}

export interface Ruling {
  id: string;
  country: CountryCode;
  courtAr: string;
  caseNumber?: string;
  decidedAt?: string;
  summaryAr: string;
  principlesAr: string[];
  sourceUrl?: string;
}

// ───────── ٤) المطابقة الذكية مع المختصين ─────────

export interface ProviderProfile {
  id: string;
  kind: "lawyer" | "translator" | "arbitrator" | "formation";
  nameAr: string;
  country: CountryCode;
  cities: string[];
  delivery: ("in-person" | "remote")[];
  /** مجالات الخبرة بمعرّفات النطاقات القانونية (legalScopes) */
  scopes: string[];
  languages: string[];
  licenseVerified: boolean;
  yearsOfExperience?: number;
}

/** طلب المستخدم كما تجمعه واجهة الخدمات أو يُستنتج من بحثه */
export interface MatchRequest {
  kind: ProviderProfile["kind"];
  country: CountryCode;
  city?: string;
  delivery: "in-person" | "remote";
  scope?: string;
  /** ملخّص الحالة من محادثة البحث (بموافقة المستخدم) */
  caseSummaryAr?: string;
  /** المواد ذات الصلة من البحث، تُستخدم لترجيح الخبرة */
  articleIds?: string[];
}

export interface MatchResult {
  providerId: string;
  score: number;
  /** أسباب مفهومة للمستخدم: «خبرة في نزاعات العمل»، «في الرياض»… */
  reasonsAr: string[];
}
