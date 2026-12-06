/** إعداد Supabase من متغيرات البيئة (يضبطها ربط Supabase مع Vercel) */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** هل الحسابات مفعّلة في هذه النسخة؟ */
export const accountsEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);
