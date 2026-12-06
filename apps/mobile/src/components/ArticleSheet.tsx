import type { CitedArticle } from "@mawil/shared";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../lib/theme";

/** نافذة تعرض نص المادة المستشهد بها */
export default function ArticleSheet({ article, onClose }: { article: CitedArticle | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={article !== null} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.handle} />
        {article && (
          <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
            <View style={styles.head}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{article.label}</Text>
                {article.title ? <Text style={styles.title}>{article.title}</Text> : null}
              </View>
              <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="إغلاق">
                <Text style={styles.close}>✕</Text>
              </Pressable>
            </View>
            <Text style={styles.body}>{article.text}</Text>
            <Text style={styles.note}>
              {article.page > 0
                ? `صفحة ${article.page} من ملف المصدر. النص مستخرج آلياً وقد يحوي أخطاء يسيرة؛ يُرجع إلى المصدر الرسمي عند الاعتماد.`
                : "المصدر: البوابة القانونية لوزارة العدل. يُرجع إلى المصدر الرسمي عند الاعتماد."}
            </Text>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)" },
  sheet: {
    maxHeight: "80%",
    backgroundColor: colors.bg2,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(217,178,106,0.3)",
    paddingHorizontal: 22,
    paddingTop: 10,
  },
  handle: { alignSelf: "center", width: 44, height: 5, borderRadius: 3, backgroundColor: colors.line, marginBottom: 14 },
  head: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  label: { fontFamily: fonts.display, fontSize: 19, lineHeight: 30, color: colors.goldHi, textAlign: "left" },
  title: { fontFamily: fonts.medium, fontSize: 15, color: colors.inkSoft, marginTop: 2, textAlign: "left" },
  close: { color: colors.inkSoft, fontSize: 20, padding: 4 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 30, color: colors.ink, marginTop: 16, textAlign: "left" },
  note: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 20, color: colors.inkDim, marginTop: 18, textAlign: "left" },
});
