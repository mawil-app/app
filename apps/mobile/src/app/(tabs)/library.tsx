import { countries, librarySections } from "@mawil/shared";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon from "../../components/Icon";
import { Button, Card, Chip, TabTitle } from "../../components/ui";
import { fetchLaws, type LawItem } from "../../lib/api";
import { colors, fonts, rtl } from "../../lib/theme";

const norm = (t: string) => t.replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

export default function Library() {
  const insets = useSafeAreaInsets();
  const [country, setCountry] = useState("sa");
  const [laws, setLaws] = useState<LawItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const ready = countries.find((c) => c.slug === country)?.libraryReady ?? false;

  const load = () => {
    setError(null);
    fetchLaws().then(setLaws, (e: Error) => setError(e.message));
  };
  useEffect(load, []);

  const groups = useMemo(() => {
    const k = norm(q.trim());
    const list = (laws ?? []).filter((l) => !k || norm(l.titleAr).includes(k));
    const map = new Map<string, LawItem[]>();
    for (const l of list) map.set(l.group, [...(map.get(l.group) ?? []), l]);
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [laws, q]);

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: 40, paddingHorizontal: 20 }} keyboardShouldPersistTaps="handled">
      <TabTitle title="المكتبة" sub="الأنظمة واللوائح التنفيذية مادةً مادة." />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {countries.map((c) => (
          <Chip key={c.slug} label={c.nameAr} active={c.slug === country} onPress={() => setCountry(c.slug)} />
        ))}
      </ScrollView>

      <View style={st.sections}>
        {librarySections.map((sec, i) => (
          <Text key={sec.id} style={[st.section, i === 0 && ready && st.sectionOn]}>
            {sec.titleAr}
            {(i > 0 || !ready) && " · قريباً"}
          </Text>
        ))}
      </View>

      {!ready ? (
        <Card style={{ alignItems: "center", marginTop: 12 }}>
          <Text style={st.soonTitle}>قريباً</Text>
          <Text style={st.soonBody}>نعمل على إضافة أنظمة هذه الدولة. المتاح الآن: المملكة العربية السعودية.</Text>
        </Card>
      ) : (
        <>
          <View style={st.searchRow}>
            <Icon name="search" size={19} color={colors.mauve} />
            <TextInput value={q} onChangeText={setQ} placeholder="ابحث عن نظام…" placeholderTextColor={colors.mauve} style={st.input} />
          </View>

          {error ? (
            <Card style={{ gap: 12, marginTop: 12 }}>
              <Text style={st.soonBody}>{error}</Text>
              <Button label="إعادة المحاولة" ghost onPress={load} />
            </Card>
          ) : !laws ? (
            <ActivityIndicator color={colors.brand} style={{ marginTop: 40 }} />
          ) : (
            groups.map(([group, items]) => (
              <View key={group} style={{ marginTop: 22 }}>
                <Text style={st.group}>
                  {group} <Text style={st.count}>({items.length})</Text>
                </Text>
                <View style={st.list}>
                  {items.map((l, i) => (
                    <Pressable
                      key={l.id}
                      onPress={() => router.push({ pathname: "/law/[id]", params: { id: l.id } })}
                      style={({ pressed }) => [st.row, i > 0 && st.rowLine, pressed && { backgroundColor: colors.ivory }]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={st.lawTitle}>{l.titleAr}</Text>
                        <Text style={st.lawMeta}>
                          {l.type} · {l.articles} مادة
                        </Text>
                      </View>
                      <Icon name="chevron" size={18} color={colors.mauve} />
                    </Pressable>
                  ))}
                </View>
              </View>
            ))
          )}
        </>
      )}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  sections: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  section: { fontFamily: fonts.medium, fontSize: 12.5, color: colors.inkDim, backgroundColor: colors.ivory, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 7, overflow: "hidden" },
  sectionOn: { backgroundColor: colors.brand, color: colors.ivory },
  soonTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.brand },
  soonBody: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: colors.inkSoft, textAlign: "center", marginTop: 4 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 18, backgroundColor: colors.bg2, borderRadius: 16, paddingHorizontal: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  input: { flex: 1, minHeight: 48, fontFamily: fonts.regular, fontSize: 15, color: colors.ink, textAlign: "right" },
  group: { ...rtl, fontFamily: fonts.bold, fontSize: 16, color: colors.ink, marginBottom: 8 },
  count: { fontFamily: fonts.regular, fontSize: 13, color: colors.mauve },
  list: { backgroundColor: colors.bg2, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 13 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  lawTitle: { ...rtl, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 24, color: colors.ink },
  lawMeta: { ...rtl, fontFamily: fonts.regular, fontSize: 12.5, color: colors.inkDim },
});
