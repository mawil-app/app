import { brand } from "@mawil/shared";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import { Button, Card, Field, Header, Notice } from "../components/ui";
import { arError, getSupabase } from "../lib/supabase";
import { colors, fonts, rtl } from "../lib/theme";
import { openSite } from "../lib/web";

export default function Signup() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  async function submit() {
    if (!name.trim() || !email.trim()) return setError("اكتب الاسم والبريد الإلكتروني.");
    if (password.length < 8) return setError("كلمة المرور ٨ أحرف على الأقل.");
    if (!terms) return setError("يلزم الموافقة على الشروط وسياسة الخصوصية.");
    setBusy(true);
    setError(null);
    const db = await getSupabase();
    if (!db) {
      setBusy(false);
      return setError("تعذّر الاتصال. تأكد من اتصالك بالإنترنت.");
    }
    const { error: e } = await db.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${brand.siteUrl}/auth/callback?next=/welcome`,
        data: { full_name: name.trim(), account_type: "individual" },
      },
    });
    setBusy(false);
    if (e) return setError(arError(e.message));
    setSent(email.trim());
  }

  if (sent) {
    return (
      <View style={{ flex: 1 }}>
        <Header title="إنشاء حساب" />
        <View style={{ padding: 22, gap: 16, alignItems: "center" }}>
          <Icon name="mail" size={44} color={colors.brand} />
          <Text style={st.title}>تحقّق من بريدك</Text>
          <Text style={st.center}>أرسلنا رابط تفعيل إلى {sent}. افتحه لتفعيل حسابك، ثم ارجع وسجّل الدخول.</Text>
          <View style={{ alignSelf: "stretch" }}>
            <Button label="تسجيل الدخول" onPress={() => router.replace("/login")} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Header title="إنشاء حساب" />
      <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: insets.bottom + 30, gap: 16 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: "center", marginVertical: 8 }}>
          <Logo size={44} />
          <Text style={st.title}>حساب مجاني في موئل</Text>
          <Text style={st.center}>احفظ اختياراتك، واحصل على اقتراحات تناسبك، واطلب الخدمات وتابعها.</Text>
        </View>
        <Field label="الاسم" value={name} onChangeText={setName} />
        <Field label="البريد الإلكتروني" value={email} onChangeText={setEmail} email placeholder="name@example.com" />
        <Field label="كلمة المرور (٨ أحرف على الأقل)" value={password} onChangeText={setPassword} secure />
        <Pressable onPress={() => setTerms((t) => !t)} style={st.terms}>
          <View style={[st.box, terms && st.boxOn]}>{terms && <Icon name="check" size={14} color={colors.ivory} stroke={2.4} />}</View>
          <Text style={st.termsText}>
            أوافق على{" "}
            <Text style={st.link} onPress={() => openSite("/terms")}>
              الشروط
            </Text>{" "}
            و
            <Text style={st.link} onPress={() => openSite("/privacy")}>
              سياسة الخصوصية
            </Text>
          </Text>
        </Pressable>
        {error && <Notice text={error} />}
        <Button label={busy ? "جارٍ الإنشاء…" : "إنشاء الحساب"} onPress={submit} />
        <Card style={{ backgroundColor: colors.ivory }} onPress={() => openSite("/signup")}>
          <Text style={st.proTitle}>محامٍ أو مترجم أو محكّم؟</Text>
          <Text style={st.proBody}>سجّل حساباً مهنياً من موقع موئل لتنضم إلى المختصين الموثّقين.</Text>
        </Card>
        <Button label="لديك حساب؟ سجّل الدخول" ghost onPress={() => router.replace("/login")} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  title: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 38, color: colors.ink, marginTop: 10, textAlign: "center" },
  center: { fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 24, color: colors.inkSoft, textAlign: "center" },
  terms: { flexDirection: "row", alignItems: "center", gap: 10 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: colors.mauve, alignItems: "center", justifyContent: "center" },
  boxOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  termsText: { ...rtl, flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.inkSoft },
  link: { color: colors.brand, fontFamily: fonts.semibold },
  proTitle: { ...rtl, fontFamily: fonts.bold, fontSize: 15, color: colors.brand },
  proBody: { ...rtl, fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 22, color: colors.inkSoft },
});
