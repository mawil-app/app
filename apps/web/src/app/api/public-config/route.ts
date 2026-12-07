import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/** إعدادات عامة لتطبيق الجوال: عنوان Supabase والمفتاح العام (القابل للنشر) فقط */
export async function GET() {
  return Response.json(
    { supabaseUrl: SUPABASE_URL, supabaseKey: SUPABASE_KEY },
    { headers: { "Cache-Control": "public, s-maxage=3600" } },
  );
}
