import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { SUPABASE_KEY, SUPABASE_URL } from "./supabase/env";

/** جريدة أم القرى: القرارات والأنظمة المنشورة (جدول gazette، يُحدَّث تلقائياً من الموقع) */

export interface GazetteItem {
  id: number;
  title: string;
  subtitle: string | null;
  category: string | null;
  hijri_date: string | null;
  published_at: string | null;
  url: string;
}

export interface GazetteDoc extends GazetteItem {
  body: string;
}

export interface GazetteHit extends GazetteItem {
  snippet: string;
}

/** أقسام الجريدة بالترتيب الذي تُعرض به */
export const GAZETTE_CATEGORIES = [
  "أوامر ملكية",
  "مراسيم ملكية",
  "قرارات مجلس الوزراء",
  "لوائح وأنظمة",
  "قرارات وزارية",
  "هيئات",
  "الديوان الملكي",
  "هيئة الخبراء بمجلس الوزراء",
  "اتفاقيات",
  "مذكرات تفاهم",
] as const;

export const GAZETTE_SOURCE = { nameAr: "جريدة أم القرى", url: "https://www.uqn.gov.sa" } as const;

/** معرّف القرار في الاستشهادات: uqn-4002572 */
export const gazetteRef = (id: number) => `uqn-${id}`;
export const parseGazetteRef = (ref: string) => (/^uqn-(\d+)$/.exec(ref)?.[1] ? Number(ref.slice(4)) : null);

const ITEM_COLS = "id,title,subtitle,category,hijri_date,published_at,url";

let client: SupabaseClient | null = null;
function db(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  client ??= createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  return client;
}

export async function searchGazette(q: string, limit = 10, category?: string | null): Promise<GazetteHit[]> {
  "use cache";
  cacheLife("minutes");
  const c = db();
  if (!c || !q.trim()) return [];
  const { data, error } = await c.rpc("search_gazette", { q, lim: limit, cat: category || null });
  if (error) throw new Error(error.message);
  return (data ?? []) as GazetteHit[];
}

export async function getGazette(id: number): Promise<GazetteDoc | null> {
  "use cache";
  cacheLife("hours");
  const c = db();
  if (!c) return null;
  const { data } = await c.from("gazette").select(`${ITEM_COLS},body`).eq("id", id).maybeSingle();
  return (data as GazetteDoc | null) ?? null;
}

export async function listGazette(opts: { category?: string | null; page?: number; perPage?: number } = {}) {
  "use cache";
  cacheLife("minutes");
  const c = db();
  const perPage = opts.perPage ?? 30;
  const page = Math.max(1, opts.page ?? 1);
  if (!c) return { items: [] as GazetteItem[], total: 0, page, perPage };
  let query = c
    .from("gazette")
    .select(ITEM_COLS, { count: "estimated" })
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("id", { ascending: false })
    .range((page - 1) * perPage, page * perPage - 1);
  if (opts.category) query = query.eq("category", opts.category);
  const { data, count } = await query;
  return { items: (data ?? []) as GazetteItem[], total: count ?? 0, page, perPage };
}

/** تاريخ النشر للعرض: الهجري ثم الميلادي */
export function gazetteDate(i: Pick<GazetteItem, "hijri_date" | "published_at">): string {
  const g = i.published_at
    ? new Date(i.published_at).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" })
    : "";
  return [i.hijri_date ? `${i.hijri_date}هـ` : "", g ? `${g}` : ""].filter(Boolean).join(" · ");
}

/** يقسّم النص الطويل إلى أجزاء لقراءة الوكيل */
export const GAZETTE_PART = 9000;
export function gazettePart(body: string, part: number): { text: string; parts: number } {
  const parts = Math.max(1, Math.ceil(body.length / GAZETTE_PART));
  const p = Math.min(Math.max(1, part), parts);
  return { text: body.slice((p - 1) * GAZETTE_PART, p * GAZETTE_PART), parts };
}
