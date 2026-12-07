import { brand } from "@mawil/shared";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/** تخزين الجلسة في الخزنة الآمنة للجهاز، مقسّمة لأن الخزنة تحدّ حجم القيمة الواحدة */
const CHUNK = 1800;
const key = (k: string) => k.replace(/[^A-Za-z0-9._-]/g, "_");

const secureStorage = {
  async getItem(k: string) {
    const n = Number(await SecureStore.getItemAsync(`${key(k)}_n`));
    if (!n) return null;
    let out = "";
    for (let i = 0; i < n; i++) out += (await SecureStore.getItemAsync(`${key(k)}_${i}`)) ?? "";
    return out;
  },
  async setItem(k: string, v: string) {
    const parts = v.match(new RegExp(`[\\s\\S]{1,${CHUNK}}`, "g")) ?? [];
    for (let i = 0; i < parts.length; i++) await SecureStore.setItemAsync(`${key(k)}_${i}`, parts[i]);
    await SecureStore.setItemAsync(`${key(k)}_n`, String(parts.length));
  },
  async removeItem(k: string) {
    const n = Number(await SecureStore.getItemAsync(`${key(k)}_n`));
    for (let i = 0; i < n; i++) await SecureStore.deleteItemAsync(`${key(k)}_${i}`);
    await SecureStore.deleteItemAsync(`${key(k)}_n`);
  },
};

let client: Promise<SupabaseClient | null> | null = null;

/** عميل Supabase: يقرأ العنوان والمفتاح العام من موقع موئل */
export function getSupabase(): Promise<SupabaseClient | null> {
  if (!client) {
    client = fetch(`${brand.siteUrl}/api/public-config`)
      .then((r) => r.json() as Promise<{ supabaseUrl: string; supabaseKey: string }>)
      .then(({ supabaseUrl, supabaseKey }) => {
        if (!supabaseUrl || !supabaseKey) return null;
        return createClient(supabaseUrl, supabaseKey, {
          auth: {
            storage: Platform.OS === "web" ? undefined : secureStorage,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: false,
          },
        });
      })
      .catch(() => {
        client = null;
        return null;
      });
  }
  return client;
}

/** ترجمة رسائل الأخطاء الشائعة */
export function arError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login")) return "البريد أو كلمة المرور غير صحيحة.";
  if (m.includes("email not confirmed")) return "لم يُفعَّل بريدك بعد. افتح رابط التفعيل المرسل إلى بريدك.";
  if (m.includes("already registered")) return "هذا البريد مسجّل مسبقاً. سجّل الدخول بدلاً من ذلك.";
  if (m.includes("password")) return "كلمة المرور ضعيفة: ٨ أحرف على الأقل.";
  if (m.includes("rate limit")) return "محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً.";
  if (m.includes("network") || m.includes("fetch")) return "تعذّر الاتصال. تأكد من اتصالك بالإنترنت.";
  return "حدث خطأ. حاول مرة أخرى.";
}
