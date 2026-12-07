"use client";

import { useCallback, useEffect, useState } from "react";
import type { CitedArticle } from "@mawil/shared";
import { useAuth } from "@/components/auth/AuthProvider";
import { supabase } from "@/lib/supabase/client";

/**
 * «مساحتي» في قاعدة البيانات: ملفات بحثية، وعناصر محفوظة، ومحادثات، ونشاط.
 * كل الوصول محمي بسياسات الصفوف: لا يرى المستخدم إلا بياناته.
 */
export type ItemKind = "article" | "law" | "answer" | "ruling" | "research" | "provider" | "note" | "document" | "quote";

export interface SavedItem {
  id: string;
  folder_id: string | null;
  kind: ItemKind;
  ref_id: string | null;
  title: string;
  body: string | null;
  meta: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Folder {
  id: string;
  title: string;
  description: string | null;
  updated_at: string;
}

export interface ConversationRow {
  id: string;
  title: string;
  folder_id: string | null;
  options: { mode?: string; scope?: string; countries?: string[] };
  turns: { role: "user" | "assistant"; content: string; articles?: CitedArticle[]; error?: boolean }[];
  updated_at: string;
}

export const itemKindLabel: Record<ItemKind, string> = {
  article: "مادة",
  law: "نظام",
  answer: "إجابة",
  ruling: "حكم",
  research: "بحث",
  provider: "مختص",
  note: "ملاحظة",
  document: "مستند",
  quote: "اقتباس",
};

export async function saveItem(item: {
  kind: ItemKind;
  title: string;
  ref_id?: string | null;
  body?: string | null;
  meta?: Record<string, unknown>;
  folder_id?: string | null;
}) {
  const { data, error } = await supabase().from("saved_items").insert(item).select().single();
  if (error) throw error;
  return data as SavedItem;
}

export function articleItem(a: CitedArticle) {
  return {
    kind: "article" as const,
    ref_id: a.id,
    title: a.label,
    body: a.text,
    meta: { title: a.title, lawId: a.lawId, sourceAr: a.sourceAr, sourceUrl: a.sourceUrl, page: a.page, href: a.href },
  };
}

/** حالة حفظ عنصر بمرجعه (مادة، نظام، مختص) مع زر تبديل */
export function useSaved(kind: ItemKind, refId: string | undefined) {
  const { user } = useAuth();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    if (!user || !refId) return;
    supabase()
      .from("saved_items")
      .select("id")
      .eq("kind", kind)
      .eq("ref_id", refId)
      .maybeSingle()
      .then(({ data }) => setId(data?.id ?? null));
  }, [user, kind, refId]);
  const toggle = useCallback(
    async (item: Parameters<typeof saveItem>[0]) => {
      if (id) {
        await supabase().from("saved_items").delete().eq("id", id);
        setId(null);
      } else {
        const row = await saveItem(item);
        setId(row.id);
      }
    },
    [id],
  );
  return { saved: Boolean(id), toggle, signedIn: Boolean(user) };
}

/** تسجيل نشاط لـ«استكمل من حيث توقفت» (إن كان السجل مفعّلاً) */
export async function logActivity(entry: { kind: "search" | "law" | "article" | "request"; title: string; href: string; ref_id?: string }) {
  try {
    const db = supabase();
    const { data: u } = await db.auth.getUser();
    if (!u.user) return;
    const { data: p } = await db.from("profiles").select("activity_enabled").eq("id", u.user.id).single();
    if (!p?.activity_enabled) return;
    // نُبقي آخر زيارة لكل مرجع فقط
    if (entry.ref_id) await db.from("activity").delete().eq("kind", entry.kind).eq("ref_id", entry.ref_id);
    await db.from("activity").insert(entry);
  } catch {
    // السجل اختياري ولا يعطّل الصفحة
  }
}

export function loginHref() {
  return `/login?next=${encodeURIComponent(typeof window === "undefined" ? "/" : window.location.pathname + window.location.search)}`;
}
