import { askSuggestions, brand, CITATION_PATTERN, type AskTurn, type CitedArticle } from "@mawil/shared";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ScrollViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ArticleSheet from "../components/ArticleSheet";
import Backdrop from "../components/Backdrop";
import GoldButton from "../components/GoldButton";
import Logo from "../components/Logo";
import Markdown from "../components/Markdown";
import { streamAsk } from "../lib/ask";
import { colors, fonts } from "../lib/theme";

interface Turn extends AskTurn {
  articles?: CitedArticle[];
  error?: boolean;
}

export default function Ask() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string }>();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<CitedArticle | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const started = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (params.q && !started.current) {
      started.current = true;
      void ask(params.q);
    }
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const history: AskTurn[] = [
      ...turns.filter((t) => !t.error).map(({ role, content }) => ({ role, content })),
      { role: "user", content: q },
    ];
    setTurns((t) => [...t, { role: "user", content: q }]);
    setInput("");
    setBusy(true);
    setStatus("يقرأ السؤال…");
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      await streamAsk(
        history,
        (event) => {
          if (event.type === "status") setStatus(event.text);
          if (event.type === "answer") {
            setTurns((t) => [...t, { role: "assistant", content: event.text, articles: event.articles }]);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          }
          if (event.type === "error") setTurns((t) => [...t, { role: "assistant", content: event.message, error: true }]);
        },
        controller.signal,
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setTurns((t) => [
        ...t,
        { role: "assistant", content: err instanceof Error ? err.message : "حدث خطأ.", error: true },
      ]);
    } finally {
      setBusy(false);
      setStatus(null);
    }
  }

  const empty = turns.length === 0 && !busy;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Backdrop />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} hitSlop={12} style={styles.back}>
          <Text style={styles.backText}>→</Text>
        </Pressable>
        <View style={styles.headerTitle}>
          <Logo size={24} />
          <Text style={styles.headerName}>{brand.agentNameAr}</Text>
        </View>
        <View style={styles.scope}>
          <Text style={styles.scopeText}>+٦٠ نظاماً</Text>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        {empty && (
          <View style={{ alignItems: "center", paddingTop: 24 }}>
            <Logo size={64} />
            <Text style={styles.emptyTitle}>{brand.agentNameAr}</Text>
            <Text style={styles.emptyBody}>
              اسأل عن الأنظمة السعودية: العمل، الشركات، المعاملات المدنية، الأحوال الشخصية، التحكيم وغيرها، ويجيبك موئل من نصوص المواد مع الاستشهاد بها.
            </Text>
            <View style={{ alignSelf: "stretch", gap: 8, marginTop: 22 }}>
              {askSuggestions.map((s) => (
                <Pressable key={s} onPress={() => ask(s)} style={styles.suggestion}>
                  <Text style={styles.suggestionText}>{s}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {turns.map((t, i) =>
          t.role === "user" ? (
            <View key={i} style={styles.userBubble}>
              <Text style={styles.userText}>{t.content}</Text>
            </View>
          ) : (
            <Answer key={i} turn={t} onOpen={setOpen} />
          ),
        )}

        {busy && status && (
          <View style={styles.status}>
            <ActivityIndicator size="small" color={colors.goldHi} />
            <Text style={styles.statusText}>{status}</Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.composerWrap, { paddingBottom: insets.bottom + 8 }]}>
        <View style={styles.composer}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="اكتب سؤالك…"
            placeholderTextColor={colors.inkDim}
            multiline
            style={styles.input}
          />
          <GoldButton onPress={() => ask(input)} disabled={busy || !input.trim()} style={{ width: 52 }}>
            {busy ? <ActivityIndicator color={colors.bg} /> : <Text style={styles.send}>↑</Text>}
          </GoldButton>
        </View>
        <Text style={styles.disclaimer}>{brand.disclaimerAr}</Text>
      </View>

      <ArticleSheet article={open} onClose={() => setOpen(null)} />
    </KeyboardAvoidingView>
  );
}

function Answer({ turn, onOpen }: { turn: Turn; onOpen: (a: CitedArticle) => void }) {
  if (turn.error) {
    return (
      <View style={styles.errorBox}>
        <Text style={styles.errorText}>{turn.content}</Text>
      </View>
    );
  }
  const articles = turn.articles ?? [];
  const order = new Map(articles.map((a, i) => [a.id, i + 1]));
  const md = turn.content.replace(CITATION_PATTERN, (_, id: string) =>
    order.has(id) ? ` [${order.get(id)}](#cite-${id})` : "",
  );
  const openId = (id: string) => {
    const a = articles.find((x) => x.id === id);
    if (a) onOpen(a);
  };

  return (
    <View style={styles.answer}>
      <View style={[styles.row, { marginBottom: 10 }]}>
        <Text style={{ color: colors.gold }}>✦</Text>
        <Text style={styles.answerName}>{brand.nameAr}</Text>
      </View>
      <Markdown text={md} onCite={openId} />
      {articles.length > 0 && (
        <View style={styles.cited}>
          <Text style={styles.citedTitle}>المواد المستشهد بها</Text>
          <View style={styles.citedList}>
            {articles.map((a, i) => (
              <Pressable key={a.id} onPress={() => onOpen(a)} style={styles.citedChip}>
                <Text style={styles.citedNum}>{i + 1}</Text>
                <Text style={styles.citedLabel}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: "rgba(5,13,12,0.85)",
  },
  back: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  backText: { color: colors.ink, fontSize: 18 },
  headerTitle: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  headerName: { fontFamily: fonts.display, fontSize: 18, color: colors.goldHi },
  scope: { borderRadius: 99, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 10, paddingVertical: 4 },
  scopeText: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkSoft },
  emptyTitle: { fontFamily: fonts.displayHeavy, fontSize: 36, lineHeight: 58, color: colors.gold, marginTop: 14 },
  emptyBody: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 26, color: colors.inkSoft, textAlign: "center", maxWidth: 320 },
  suggestion: { borderRadius: 16, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, paddingHorizontal: 16, paddingVertical: 13 },
  suggestionText: { fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 23, color: colors.inkSoft, textAlign: "left" },
  userBubble: {
    alignSelf: "flex-start",
    maxWidth: "88%",
    borderRadius: 18,
    borderTopStartRadius: 4,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.cardStrong,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  userText: { fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 26, color: colors.ink, textAlign: "left" },
  answer: { borderRadius: 24, borderTopEndRadius: 6, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, padding: 18 },
  answerName: { fontFamily: fonts.semibold, fontSize: 14, color: colors.gold },
  cited: { marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.line },
  citedTitle: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkDim, marginBottom: 10, textAlign: "left" },
  citedList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  citedChip: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, borderWidth: 1, borderColor: "rgba(217,178,106,0.3)", backgroundColor: "rgba(5,13,12,0.5)", paddingHorizontal: 11, paddingVertical: 7 },
  citedNum: { fontFamily: fonts.bold, fontSize: 12, color: colors.goldHi },
  citedLabel: { fontFamily: fonts.regular, fontSize: 12, color: colors.goldHi },
  status: { flexDirection: "row", alignItems: "center", gap: 10 },
  statusText: { fontFamily: fonts.medium, fontSize: 13.5, color: colors.goldHi },
  errorBox: { borderRadius: 18, borderWidth: 1, borderColor: "rgba(242,167,167,0.3)", backgroundColor: "rgba(239,68,68,0.1)", padding: 14 },
  errorText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 24, color: colors.danger, textAlign: "left" },
  composerWrap: { paddingHorizontal: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: "rgba(5,13,12,0.92)" },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 8, borderRadius: 20, borderWidth: 1, borderColor: "rgba(217,178,106,0.35)", backgroundColor: colors.cardStrong, padding: 6 },
  input: { flex: 1, minWidth: 0, maxHeight: 130, minHeight: 46, fontFamily: fonts.regular, fontSize: 15.5, color: colors.ink, paddingHorizontal: 10, paddingTop: 12, paddingBottom: 12, textAlign: "right" },
  send: { fontFamily: fonts.bold, fontSize: 22, color: colors.bg },
  disclaimer: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkDim, textAlign: "center", marginTop: 6 },
});
