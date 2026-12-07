import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../components/AuthProvider";
import Logo from "../components/Logo";
import { Button, Field, Header, Notice } from "../components/ui";
import { arError, getSupabase } from "../lib/supabase";
import { colors, fonts } from "../lib/theme";
import { openSite } from "../lib/web";

export default function Login() {
  const insets = useSafeAreaInsets();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!email.trim() || !password) return setError("اكتب البريد وكلمة المرور.");
    setBusy(true);
    setError(null);
    const db = await getSupabase();
    if (!db) {
      setBusy(false);
      return setError("تعذّر الاتصال. تأكد من اتصالك بالإنترنت.");
    }
    const { error: e } = await db.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (e) return setError(arError(e.message));
    await refresh();
    router.back();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Header title="تسجيل الدخول" />
      <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: insets.bottom + 30, gap: 16 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: "center", marginVertical: 8 }}>
          <Logo size={44} />
          <Text style={st.title}>أهلاً بعودتك</Text>
          <Text style={st.sub}>حسابك نفسه في الموقع والتطبيق.</Text>
        </View>
        <Field label="البريد الإلكتروني" value={email} onChangeText={setEmail} email placeholder="name@example.com" />
        <Field label="كلمة المرور" value={password} onChangeText={setPassword} secure />
        {error && <Notice text={error} />}
        <Button label={busy ? "جارٍ الدخول…" : "دخول"} onPress={submit} />
        <Pressable onPress={() => openSite("/forgot-password")} hitSlop={8}>
          <Text style={st.link}>نسيت كلمة المرور؟</Text>
        </Pressable>
        <View style={st.sep} />
        <Button label="إنشاء حساب جديد" ghost onPress={() => router.replace("/signup")} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 38, color: colors.ink, marginTop: 10 },
  sub: { fontFamily: fonts.regular, fontSize: 14, color: colors.inkSoft },
  link: { fontFamily: fonts.medium, fontSize: 14, color: colors.brand, textAlign: "center" },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line, marginVertical: 4 },
});
