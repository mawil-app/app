import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon from "../../components/Icon";
import { Button, Card, Header } from "../../components/ui";
import { fetchLaw, type ArticleItem, type LawDetail } from "../../lib/api";
import { openAsk } from "../../lib/nav";
import { colors, fonts, rtl } from "../../lib/theme";

const norm = (t: string) => t.replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

export default function LawReader() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<LawDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const load = () => {
    setError(null);
    fetchLaw(id).then(setData, (e: Error) => setError(e.message));
  };
  useEffect(load, [id]);

  const list = useMemo(() => {
    const all = data?.articles ?? [];
    const k = norm(q.trim());
    if (!k) return all;
    return all.filter((a) => norm(`${a.numberLabel} ${a.title} ${a.text}`).includes(k));
  }, [data, q]);

  return (
    <View style={{ flex: 1 }}>
      <Header title={data?.law.titleAr ?? "المكتبة"} />
      {error ? (
        <Card style={{ margin: 20, gap: 12 }}>
          <Text style={st.body}>{error}</Text>
          <Button label="إعادة المحاولة" ghost onPress={load} />
        </Card>
      ) : !data ? (
        <ActivityIndicator color={colors.brand} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(a) => a.id}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 30, gap: 12 }}
          ListHeaderComponent={
            <View style={{ gap: 12, marginBottom: 4 }}>
              <View>
                <Text style={st.title}>{data.law.titleAr}</Text>
                <Text style={st.meta}>
                  {data.law.type} · {data.articles.length} مادة{data.law.issuance ? ` · ${data.law.issuance}` : ""}
                </Text>
              </View>
              <View style={st.searchRow}>
                <Icon name="search" size={19} color={colors.mauve} />
                <TextInput value={q} onChangeText={setQ} placeholder="ابحث في المواد…" placeholderTextColor={colors.mauve} style={st.input} />
              </View>
              {q.trim() ? <Text style={st.meta}>{list.length} نتيجة</Text> : null}
            </View>
          }
          renderItem={({ item, index }) => <Article a={item} showSection={index === 0 || list[index - 1].section !== item.section} lawTitle={data.law.titleAr} />}
        />
      )}
    </View>
  );
}

function Article({ a, showSection, lawTitle }: { a: ArticleItem; showSection: boolean; lawTitle: string }) {
  return (
    <View style={{ gap: 8 }}>
      {showSection && a.section ? <Text style={st.section}>{a.section}</Text> : null}
      <Card style={{ padding: 16 }}>
        <View style={st.head}>
          <Text style={st.label}>{a.kind === "law" ? `المادة ${a.numberLabel}` : a.label}</Text>
          {a.amended ? <Text style={st.amended}>معدّلة</Text> : null}
        </View>
        {a.title ? <Text style={st.artTitle}>{a.title}</Text> : null}
        <Text selectable style={st.body}>
          {a.text}
        </Text>
        <Pressable onPress={() => openAsk(`اشرح ${a.label} من ${lawTitle}`)} style={st.ask}>
          <Icon name="spark" size={15} color={colors.brand} />
          <Text style={st.askText}>اسأل موئل عن هذه المادة</Text>
        </Pressable>
      </Card>
    </View>
  );
}

const st = StyleSheet.create({
  title: { ...rtl, fontFamily: fonts.bold, fontSize: 24, lineHeight: 38, color: colors.ink },
  meta: { ...rtl, fontFamily: fonts.regular, fontSize: 13, color: colors.inkDim },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.bg2, borderRadius: 16, paddingHorizontal: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  input: { flex: 1, minHeight: 46, fontFamily: fonts.regular, fontSize: 15, color: colors.ink, textAlign: "right" },
  section: { ...rtl, fontFamily: fonts.semibold, fontSize: 14, color: colors.mauve, marginTop: 8 },
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { ...rtl, flex: 1, fontFamily: fonts.bold, fontSize: 15.5, color: colors.brand },
  amended: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.inkDim, backgroundColor: colors.ivory, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, overflow: "hidden" },
  artTitle: { ...rtl, fontFamily: fonts.semibold, fontSize: 14.5, color: colors.inkSoft, marginTop: 2 },
  body: { ...rtl, fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 28, color: colors.ink, marginTop: 8 },
  ask: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", marginTop: 12, backgroundColor: colors.lavSoft, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 7 },
  askText: { fontFamily: fonts.medium, fontSize: 13, color: colors.brand },
});
