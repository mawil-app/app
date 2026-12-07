import { brand } from "@mawil/shared";

export interface LawItem {
  id: string;
  titleAr: string;
  type: string;
  group: string;
  articles: number;
}

export interface ArticleItem {
  id: string;
  label: string;
  numberLabel: string;
  kind: "law" | "regulation";
  title: string;
  section: string;
  text: string;
  amended: boolean;
}

export interface LawDetail {
  law: { id: string; titleAr: string; type: string; summary: string; issuance: string };
  articles: ArticleItem[];
}

const cache = new Map<string, unknown>();

async function get<T>(path: string): Promise<T> {
  if (cache.has(path)) return cache.get(path) as T;
  const res = await fetch(`${brand.siteUrl}${path}`);
  if (!res.ok) throw new Error("تعذّر تحميل البيانات. تأكد من اتصالك بالإنترنت.");
  const data = (await res.json()) as T;
  cache.set(path, data);
  return data;
}

export const fetchLaws = () => get<{ laws: LawItem[] }>("/api/library").then((d) => d.laws);
export const fetchLaw = (id: string) => get<LawDetail>(`/api/library/${encodeURIComponent(id)}`);
