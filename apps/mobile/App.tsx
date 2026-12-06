import { StatusBar } from "expo-status-bar";
import { I18nManager, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { brand, services } from "@mawil/shared";

// موئل تطبيق عربي: الاتجاه من اليمين لليسار دائماً
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const colors = {
  background: "#f8f6f1",
  foreground: "#1c2321",
  inkSoft: "#55615d",
  brand: "#0f4c45",
  accent: "#b08a3e",
  card: "#ffffff",
  line: "#e4e0d6",
};

const evidence = [
  { title: "الأنظمة السعودية", body: "تصفّح الأنظمة واللوائح مادةً مادة، مع رابط المصدر الرسمي." },
  { title: brand.agentNameAr, body: "اسأل بكلامك، ويجيبك من نصوص الأنظمة مع رقم المادة." },
  { title: "عربي وإنجليزي", body: "النص النظامي باللغتين جنباً إلى جنب." },
];

export default function App() {
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.title}>{brand.nameArVocalized}</Text>
          <Text style={styles.tagline}>{brand.taglineAr}</Text>
          <TextInput
            editable={false}
            placeholder={`${brand.agentNameAr} (قريباً)`}
            placeholderTextColor={colors.inkSoft}
            style={styles.search}
          />
        </View>

        <SectionTitle title="لِمَا يُستدَلُّ به" subtitle="الأنظمة والأدلة" />
        {evidence.map((item) => (
          <Card key={item.title} title={item.title} body={item.body} />
        ))}

        <SectionTitle title="ولِمَن يُستعانُ به" subtitle="مقدمو خدمات موثّقون" />
        {services.map((s) => (
          <Card key={s.kind} title={s.titleAr} body={s.descriptionAr} featured={s.featured} />
        ))}

        <Text style={styles.disclaimer}>{brand.disclaimerAr}</Text>
      </ScrollView>
      <StatusBar style="dark" />
    </View>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionHeading}>{title}</Text>
      <Text style={styles.sectionSub}>{subtitle}</Text>
    </View>
  );
}

function Card({ title, body, featured }: { title: string; body: string; featured?: boolean }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>
        {title}
        {featured ? <Text style={{ color: colors.accent }}>  ★</Text> : null}
      </Text>
      <Text style={styles.cardBody}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 72, paddingBottom: 40 },
  hero: { alignItems: "center", marginBottom: 24 },
  title: { fontSize: 44, fontWeight: "700", color: colors.brand },
  tagline: { fontSize: 18, color: colors.inkSoft, marginTop: 8, textAlign: "center" },
  search: {
    marginTop: 24,
    alignSelf: "stretch",
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    textAlign: "right",
  },
  sectionTitle: { flexDirection: "row", alignItems: "baseline", gap: 10, marginTop: 24, marginBottom: 12 },
  sectionHeading: { fontSize: 22, fontWeight: "700", color: colors.foreground },
  sectionSub: { fontSize: 14, color: colors.inkSoft },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 17, fontWeight: "600", color: colors.brand, textAlign: "left" },
  cardBody: { fontSize: 15, lineHeight: 24, color: colors.inkSoft, marginTop: 6, textAlign: "left" },
  disclaimer: { fontSize: 13, color: colors.inkSoft, marginTop: 24, textAlign: "center" },
});
