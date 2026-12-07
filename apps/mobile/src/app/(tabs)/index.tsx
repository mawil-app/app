import { brand, countries, personalQuestions, searchModes, type SearchMode } from "@mawil/shared";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../components/AuthProvider";
import Icon from "../../components/Icon";
import Logo from "../../components/Logo";
import { Card, Chip } from "../../components/ui";
import { openAsk } from "../../lib/nav";
import { colors, fonts, rtl, shadow } from "../../lib/theme";

const modes = searchModes.filter((m) => m.id !== "analyze");


const pillars = [
  { title: "تستدلّ", body: "مكتبة الأنظمة واللوائح مادةً مادة.", go: () => router.navigate("/library") },
  { title: "تستكشف", body: "اسأل موئل، وخذ الجواب من نصوص المواد مع الاستشهاد بها.", go: () => openAsk() },
  { title: "تستعين", body: "محامون ومترجمون ومحكّمون موثّقون.", go: () => router.navigate("/services") },
];

export default function Home() {
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<SearchMode>("search");
  const current = modes.find((m) => m.id === mode) ?? modes[0];
  const { profile } = useAuth();
  const personal = mode === "search" && profile?.personalized_at ? personalQuestions(profile.usage, profile.goals, 3) : [];
  const suggestions = personal.length ? personal : current.suggestions.slice(0, 3);
  const first = profile?.full_name?.trim().split(/\s+/)[0];

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 28, paddingBottom: 40, paddingHorizontal: 20 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ alignItems: "center" }}>
        <Logo size={52} />
        <Text style={st.name}>{brand.nameArVocalized}</Text>
        <Text style={st.tagline}>{brand.taglineArLight}</Text>
      </View>

      {/* البحث */}
      <View style={st.search}>
        <View style={st.modes}>
          {modes.map((m) => (
            <Chip key={m.id} label={m.titleAr} active={m.id === mode} onPress={() => setMode(m.id)} />
          ))}
        </View>
        <View style={st.inputRow}>
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={current.placeholderAr}
            placeholderTextColor={colors.mauve}
            onSubmitEditing={() => openAsk(q, mode)}
            returnKeyType="search"
            style={st.input}
          />
          <Pressable onPress={() => openAsk(q, mode)} style={st.go} accessibilityLabel="ابحث">
            <Icon name="search" size={22} color={colors.ivory} />
          </Pressable>
        </View>
        <Text style={st.hint}>{current.hintAr}</Text>
      </View>

      <View style={{ gap: 8, marginTop: 14 }}>
        {personal.length > 0 && <Text style={st.forYou}>{first ? `${first}، ` : ""}مقترحة لك بحسب اهتماماتك</Text>}
        {suggestions.map((s) => (
          <Pressable key={s} onPress={() => openAsk(s, mode)} style={st.suggestion}>
            <Icon name="spark" size={16} color={colors.mauve} />
            <Text style={st.suggestionText}>{s}</Text>
          </Pressable>
        ))}
      </View>

      {/* الركائز */}
      <View style={{ gap: 12, marginTop: 28 }}>
        {pillars.map((p) => (
          <Card key={p.title} onPress={p.go} style={st.pillar}>
            <View style={{ flex: 1 }}>
              <Text style={st.pillarTitle}>{p.title}</Text>
              <Text style={st.pillarBody}>{p.body}</Text>
            </View>
            <Icon name="chevron" size={20} color={colors.mauve} />
          </Card>
        ))}
      </View>

      {/* الدول */}
      <Text style={st.section}>من الخليج إلى آفاق أوسع</Text>
      <View style={st.countries}>
        {countries.map((c) => (
          <Chip key={c.code} label={c.libraryReady ? c.nameAr : `${c.nameAr} · قريباً`} active={c.libraryReady} muted={!c.libraryReady} />
        ))}
      </View>

      <Text style={st.disclaimer}>{brand.disclaimerAr}</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  name: { fontFamily: fonts.brand, fontSize: 34, lineHeight: 56, color: colors.ink, marginTop: 8 },
  tagline: { fontFamily: fonts.regular, fontSize: 15, color: colors.inkSoft, textAlign: "center" },
  search: { marginTop: 26, backgroundColor: colors.bg2, borderRadius: 24, padding: 14, ...shadow, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  modes: { flexDirection: "row", gap: 8, marginBottom: 10 },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  input: { flex: 1, minWidth: 0, minHeight: 50, borderRadius: 16, backgroundColor: colors.bg, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 15.5, color: colors.ink, textAlign: "right" },
  go: { width: 50, height: 50, borderRadius: 16, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  hint: { ...rtl, fontFamily: fonts.regular, fontSize: 12.5, color: colors.inkDim, marginTop: 10 },
  suggestion: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 16, backgroundColor: colors.ivory, paddingHorizontal: 14, paddingVertical: 12 },
  suggestionText: { ...rtl, flex: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: colors.inkSoft },
  forYou: { ...rtl, fontFamily: fonts.medium, fontSize: 13, color: colors.mauve },
  pillar: { flexDirection: "row", alignItems: "center", gap: 12 },
  pillarTitle: { ...rtl, fontFamily: fonts.bold, fontSize: 19, lineHeight: 30, color: colors.brand },
  pillarBody: { ...rtl, fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: colors.inkSoft },
  section: { ...rtl, fontFamily: fonts.bold, fontSize: 17, color: colors.ink, marginTop: 30, marginBottom: 12 },
  countries: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  disclaimer: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkDim, textAlign: "center", marginTop: 30 },
});
