import { NextResponse, type NextRequest } from "next/server";
import { accountsEnabled } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";

/** رابط التحقق من البريد واستعادة كلمة المرور: يحوّل الرمز إلى جلسة */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/welcome";
  // نقبل المسارات الداخلية فقط
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  if (accountsEnabled && code) {
    const db = await supabaseServer();
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  return NextResponse.redirect(new URL("/login?error=link", url.origin));
}
