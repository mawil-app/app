import { brand, goalOptions, usageOptions } from "@mawil/shared";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../components/AuthProvider";
import Icon, { type IconName } from "../../components/Icon";
import Logo from "../../components/Logo";
import { Button, Card, Notice, TabTitle } from "../../components/ui";
import { getSupabase } from "../../lib/supabase";
import { colors, fonts, rtl } from "../../lib/theme";
import { openSite } from "../../lib/web";

function Rows({ items }: { items: { label: string; icon: IconName; go: () => void; danger?: boolean }[] }) {
  return (
    <View style={st.rows}>
      {items.map((r, i) => (
        <Pressable key={r.label} onPress={r.go} style={({ pressed }) => [st.row, i > 0 && st.rowLine, pressed && { backgroundColor: colors.ivory }]}>
          <Text style={[st.rowText, r.danger && { color: colors.danger }]}>{r.label}</Text>
          <Icon name={r.icon} size={18} color={r.danger ? colors.danger : colors.mauve} />
        </Pressable>
      ))}
    </View>
  );
}

export default function Account() {
  const insets = useSafeAreaInsets();
  const { ready, user, profile, signOut } = useAuth();
  const [msg, setMsg] = useState<string | null>(null);

  const general: { label: string; icon: IconName; go: () => void }[] = [
    { label: "عن موئل", icon: "about", go: () => router.push("/about") },
    { label: "سياسة الخصوصية", icon: "external", go: () => void openSite("/privacy") },
    { label: "الشروط والأحكام", icon: "external", go: () => void openSite("/terms") },
    { label: "تواصل معنا", icon: "mail", go: () => void Linking.openURL("mailto:support@mawil-app.com").catch(() => {}) },
  ];

  function confirmDelete() {
    Alert.alert(
      "حذف الحساب نهائياً",
      "سنحذف حسابك وجميع بياناتك المحفوظة (الاختيارات، المحادثات، المجلدات، الطلبات). لا يمكن التراجع.",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "احذف حسابي",
          style: "destructive",
          onPress: async () => {
            const db = await getSupabase();
            const { error } = (await db?.rpc("delete_my_account")) ?? { error: new Error("offline") };
            if (error) return setMsg("تعذّر حذف الحساب. حاول مرة أخرى أو راسلنا.");
            await signOut();
            setMsg("حُذف حسابك وجميع بياناتك.");
          },
        },
      ],
    );
  }

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: 40, paddingHorizontal: 20, gap: 14 }}>
      <TabTitle title="حسابي" />
      {msg && <Notice text={msg} ok />}

      {!ready ? (
        <ActivityIndicator color={colors.brand} style={{ marginTop: 30 }} />
      ) : !user ? (
        <Card style={{ alignItems: "center", gap: 10 }}>
          <Logo size={40} />
          <Text style={st.title}>حساب مجاني في {brand.nameAr}</Text>
          <Text style={st.center}>احفظ اختياراتك، واحصل على أسئلة واقتراحات تناسبك، وتابع طلباتك. حسابك نفسه في الموقع والتطبيق.</Text>
          <View style={{ alignSelf: "stretch", gap: 10, marginTop: 6 }}>
            <Button label="إنشاء حساب" onPress={() => router.push("/signup")} />
            <Button label="تسجيل الدخول" ghost onPress={() => router.push("/login")} />
          </View>
        </Card>
      ) : (
        <>
          <Card style={st.me}>
            <View style={st.avatar}>
              <Icon name="user" size={26} color={colors.brand} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.name}>{profile?.full_name || "مستخدم موئل"}</Text>
              <Text style={st.email}>{user.email}</Text>
            </View>
          </Card>
          {profile?.suspended && <Notice text="الحساب معلّق مؤقتاً. راسلنا على support@mawil-app.com للاستفسار." />}

          <Card onPress={() => router.push("/personalize")} style={{ gap: 6 }}>
            <View style={st.between}>
              <Text style={st.sectionTitle}>اهتماماتك</Text>
              <Text style={st.edit}>تعديل</Text>
            </View>
            {profile?.usage || profile?.goals?.length ? (
              <View style={st.tags}>
                {profile.usage && <Text style={[st.tag, st.tagOn]}>{usageOptions.find((u) => u.id === profile.usage)?.titleAr}</Text>}
                {profile.goals.map((g) => (
                  <Text key={g} style={st.tag}>
                    {goalOptions.find((o) => o.id === g)?.titleAr ?? g}
                  </Text>
                ))}
              </View>
            ) : (
              <Text style={st.muted}>لم تحدد اهتماماتك بعد. حدّدها لنقترح عليك ما يناسبك.</Text>
            )}
          </Card>

          <Rows
            items={[
              { label: "طلباتي", icon: "external", go: () => void openSite("/requests") },
              { label: "الرسائل", icon: "external", go: () => void openSite("/messages") },
              { label: "مساحتي", icon: "external", go: () => void openSite("/workspace") },
            ]}
          />
          <Text style={st.hint}>تفتح هذه الصفحات من موقع موئل، وقد يُطلب منك تسجيل الدخول فيه.</Text>
        </>
      )}

      <Rows items={general} />

      {user && (
        <Rows
          items={[
            { label: "تسجيل الخروج", icon: "back", go: () => void signOut() },
            { label: "حذف الحساب", icon: "close", go: confirmDelete, danger: true },
          ]}
        />
      )}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  title: { fontFamily: fonts.bold, fontSize: 19, color: colors.ink, textAlign: "center", marginTop: 4 },
  center: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: colors.inkSoft, textAlign: "center" },
  me: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.lavSoft, alignItems: "center", justifyContent: "center" },
  name: { ...rtl, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  email: { ...rtl, fontFamily: fonts.regular, fontSize: 13.5, color: colors.inkDim },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { ...rtl, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  edit: { fontFamily: fonts.medium, fontSize: 13.5, color: colors.brand },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  tag: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.inkSoft, backgroundColor: colors.ivory, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, overflow: "hidden" },
  tagOn: { backgroundColor: colors.brand, color: colors.ivory },
  muted: { ...rtl, fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 22, color: colors.inkDim },
  rows: { backgroundColor: colors.bg2, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 15 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  rowText: { ...rtl, flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  hint: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkDim, textAlign: "center", marginTop: -6 },
});
