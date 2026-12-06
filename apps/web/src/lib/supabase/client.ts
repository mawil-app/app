"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL, accountsEnabled } from "./env";

let client: SupabaseClient | null = null;

/** عميل المتصفح (الجلسة في ملفات تعريف آمنة؛ والبيانات محمية بسياسات الصفوف) */
export function supabase(): SupabaseClient {
  if (!accountsEnabled) throw new Error("الحسابات غير مفعّلة بعد.");
  client ??= createBrowserClient(SUPABASE_URL, SUPABASE_KEY);
  return client;
}

export { accountsEnabled };
