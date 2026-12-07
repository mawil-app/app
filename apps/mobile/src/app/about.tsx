import { brand } from "@mawil/shared";
import Constants from "expo-constants";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon, { type IconName } from "../components/Icon";
import Logo from "../components/Logo";
import { Card, Header } from "../components/ui";
import { colors, fonts, rtl } from "../lib/theme";
import { openSite } from "../lib/web";

const stages = [
  { title: "تستدلّ", body: "نصوص الأنظمة واللوائح من مصادرها الرسمية، مادةً مادة." },
  { title: "تستكشف", body: "اسأل موئل بلغتك، ويجيبك من نصوص المواد مع الاستشهاد بها." },
  { title: "تستعين", body: "مختصون موثّقون: محاماة، ترجمة، تحكيم، وتأسيس شركات." },
  { title: "من الخليج إلى آفاق أوسع", body: "نبدأ بالسعودية، وتتبعها بقية دول الخليج تباعاً." },
];

const links: { label: string; icon: IconName; go: () => void }[] = [
  { label: "الموقع الإلكتروني", icon: "external", go: () => openSite("/") },
  { label: "سياسة الخصوصية", icon: "external", go: () => openSite("/privacy") },
  { label: "الشروط والأحكام", icon: "external", go: () => openSite("/terms") },
  { label: "تواصل معنا", icon: "mail", go: () => Linking.openURL("mailto:support@mawil-app.com").catch(() => {}) },
];

export default function About() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
    <Header title="عن موئل" />
    <ScrollView contentContainerStyle={{ paddingTop: 24, paddingBottom: insets.bottom + 40, paddingHorizontal: 20, gap: 12 }}>
      <View style={{ alignItems: "center", marginBottom: 10 }}>
        <Logo size={58} />
        <Text style={st.name}>{brand.nameArVocalized}</Text>
        <Text style={st.tagline}>{brand.taglineAr}</Text>
      </View>

      {stages.map((x) => (
        <Card key={x.title}>
          <Text style={st.title}>{x.title}</Text>
          <Text style={st.body}>{x.body}</Text>
        </Card>
      ))}

      <View style={st.links}>
        {links.map((l, i) => (
          <Pressable key={l.label} onPress={l.go} style={({ pressed }) => [st.link, i > 0 && st.linkLine, pressed && { backgroundColor: colors.ivory }]}>
            <Text style={st.linkText}>{l.label}</Text>
            <Icon name={l.icon} size={18} color={colors.mauve} />
          </Pressable>
        ))}
      </View>

      <Text style={st.foot}>{brand.disclaimerAr}</Text>
      <Text style={st.foot}>الإصدار {Constants.expoConfig?.version ?? "1.0.0"}</Text>
    </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  name: { fontFamily: fonts.brand, fontSize: 32, lineHeight: 54, color: colors.ink, marginTop: 8 },
  tagline: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 26, color: colors.inkSoft, textAlign: "center" },
  title: { ...rtl, fontFamily: fonts.bold, fontSize: 17, lineHeight: 28, color: colors.brand },
  body: { ...rtl, fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: colors.inkSoft },
  links: { backgroundColor: colors.bg2, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, overflow: "hidden", marginTop: 10 },
  link: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 15 },
  linkLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  linkText: { ...rtl, flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  foot: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkDim, textAlign: "center" },
});
