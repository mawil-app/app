import { brand, CITATION_PATTERN, searchModes, type AskTurn, type CitedArticle, type SearchMode } from "@mawil/shared";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams } from "expo-router";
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
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import Markdown from "../components/Markdown";
import { Chip, Header } from "../components/ui";
import { streamAsk } from "../lib/ask";
import { colors, fonts, rtl, shadow } from "../lib/theme";

const modes = searchModes.filter((m) => m.id !== "analyze");

interface Turn extends AskTurn {
  articles?: CitedArticle[];
  error?: boolean;
}

export default function Ask() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; mode?: SearchMode }>();
  const [mode, setMode] = useState<SearchMode>(params.mode === "compare" ? "compare" : "search");
  const current = modes.find((m) => m.id === mode) ?? modes[0];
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
        mode,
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
      <Header title={brand.agentNameAr} />

      <ScrollView
        ref={scrollRef}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        {empty && (
          <View style={{ alignItems: "center", paddingTop: 30 }}>
            <Logo size={46} />
            <Text style={styles.emptyTitle}>{brand.agentNameAr}</Text>
            <Text style={styles.emptyBody}>{current.hintAr}</Text>
            <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
              {modes.map((m) => (
                <Chip key={m.id} label={m.titleAr} active={m.id === mode} onPress={() => setMode(m.id)} />
              ))}
            </View>
            <View style={{ alignSelf: "stretch", gap: 8, marginTop: 18 }}>
              {current.suggestions.map((s) => (
                <Pressable key={s} onPress={() => ask(s)} style={styles.suggestion}>
                  <Icon name="spark" size={16} color={colors.mauve} />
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
            <ActivityIndicator size="small" color={colors.brand} />
            <Text style={styles.statusText}>{status}</Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.composerWrap, { paddingBottom: insets.bottom + 8 }]}>
        <View style={styles.composer}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={current.placeholderAr}
            placeholderTextColor={colors.mauve}
            multiline
            style={styles.input}
          />
          <Pressable
            onPress={() => ask(input)}
            disabled={busy || !input.trim()}
            accessibilityLabel="إرسال"
            style={[styles.sendBtn, (busy || !input.trim()) && { opacity: 0.45 }]}
          >
            {busy ? <ActivityIndicator color={colors.ivory} /> : <Icon name="send" size={22} color={colors.ivory} stroke={2.2} />}
          </Pressable>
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
        <Logo size={16} />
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
  emptyTitle: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 42, color: colors.ink, marginTop: 10 },
  emptyBody: { fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 24, color: colors.inkSoft, textAlign: "center", maxWidth: 320 },
  suggestion: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 16, backgroundColor: colors.ivory, paddingHorizontal: 14, paddingVertical: 12 },
  suggestionText: { ...rtl, flex: 1, fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: colors.inkSoft },
  userBubble: { alignSelf: "flex-start", maxWidth: "88%", borderRadius: 20, borderTopStartRadius: 6, backgroundColor: colors.brand, paddingHorizontal: 15, paddingVertical: 11 },
  userText: { ...rtl, fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 26, color: colors.ivory },
  answer: { borderRadius: 22, borderTopEndRadius: 6, backgroundColor: colors.bg2, padding: 18, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, ...shadow },
  answerName: { fontFamily: fonts.semibold, fontSize: 14, color: colors.brand },
  cited: { marginTop: 18, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  citedTitle: { ...rtl, fontFamily: fonts.medium, fontSize: 12.5, color: colors.inkDim, marginBottom: 10 },
  citedList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  citedChip: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, backgroundColor: colors.lavSoft, paddingHorizontal: 11, paddingVertical: 7 },
  citedNum: { fontFamily: fonts.bold, fontSize: 12, color: colors.brand },
  citedLabel: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.brand },
  status: { flexDirection: "row", alignItems: "center", gap: 10 },
  statusText: { fontFamily: fonts.medium, fontSize: 13.5, color: colors.brand },
  errorBox: { borderRadius: 18, backgroundColor: "#fdecea", padding: 14 },
  errorText: { ...rtl, fontFamily: fonts.regular, fontSize: 14, lineHeight: 24, color: colors.danger },
  composerWrap: { paddingHorizontal: 12, paddingTop: 8, backgroundColor: colors.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 8, borderRadius: 22, backgroundColor: colors.bg2, padding: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, ...shadow },
  input: { flex: 1, minWidth: 0, maxHeight: 130, minHeight: 46, fontFamily: fonts.regular, fontSize: 15.5, color: colors.ink, paddingHorizontal: 10, paddingTop: 12, paddingBottom: 12, textAlign: "right" },
  sendBtn: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  disclaimer: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkDim, textAlign: "center", marginTop: 6 },
});
