import { brand, services, type ProviderKind } from "@mawil/shared";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Backdrop from "../components/Backdrop";
import GoldButton from "../components/GoldButton";
import Logo from "../components/Logo";
import { colors, fonts } from "../lib/theme";

const samples = ["كم مدة الإجازة السنوية؟", "مكافأة نهاية الخدمة", "تأسيس شركة ذات مسؤولية محدودة"];

/** سؤال يفتح «اسأل موئل» من بطاقة كل خدمة */
const serviceQuestion: Record<ProviderKind, string> = {
  translator: "هل يشترط نظام الشركات أن تكون عقود الشركة ووثائقها باللغة العربية؟",
  arbitrator: "كيف تُحل النزاعات بين الشركاء في نظام الشركات؟",
  formation: "ما أنواع الشركات في نظام الشركات وما الفرق بينها؟",
  lawyer: "ما حقوق العامل إذا فُصل دون سبب مشروع؟",
};

const serviceIcon: Record<ProviderKind, string> = {
  translator: "文A",
  arbitrator: "⚖︎",
  formation: "▦",
  lawyer: "§",
};

const evidence = [
  { title: "+٦٠ نظاماً ولائحة", body: "من البوابة القانونية لوزارة العدل، مادةً مادة." },
  { title: "العمل والشركات", body: "النظامان ولوائحهما التنفيذية." },
  { title: "المعاملات المدنية", body: "٧٢١ مادة، مع الإثبات والتحكيم." },
  { title: "الأحوال الشخصية", body: "النظام ولائحته، والمرافعات والتنفيذ." },
]

const countries = [
  { name: "السعودية", live: true },
  { name: "الإمارات", live: false },
  { name: "قطر", live: false },
  { name: "الكويت", live: false },
  { name: "البحرين", live: false },
  { name: "عُمان", live: false },
];

function ask(q?: string) {
  router.push(q?.trim() ? { pathname: "/ask", params: { q: q.trim() } } : "/ask");
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState("");

  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40, paddingHorizontal: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* الشريط العلوي */}
        <View style={styles.nav}>
          <View style={styles.row}>
            <Logo size={30} />
            <Text style={styles.navName}>{brand.nameAr}</Text>
          </View>
          <Pressable onPress={() => ask()} style={styles.navBtn}>
            <Text style={styles.navBtnText}>{brand.agentNameAr}</Text>
          </Pressable>
        </View>

        {/* الواجهة */}
        <View style={styles.hero}>
          <View style={styles.halo}>
            <LinearGradient
              colors={["rgba(246,224,170,0.35)", "rgba(217,178,106,0.04)"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
            />
            <Logo size={96} />
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>أنظمة الخليج والذكاء الاصطناعي في مكان واحد</Text>
          </View>
          <Text style={styles.title}>{brand.nameArVocalized}</Text>
          <Text style={styles.tagline}>{brand.taglineAr}</Text>
          <Text style={styles.taglineEn}>MAWIL — {brand.taglineEn}</Text>

          <View style={styles.searchBox}>
            <TextInput
              value={q}
              onChangeText={setQ}
              onSubmitEditing={() => ask(q)}
              returnKeyType="send"
              placeholder="اسأل عن أي نظام سعودي…"
              placeholderTextColor={colors.inkDim}
              style={styles.searchInput}
            />
            <GoldButton onPress={() => ask(q)}>اسأل موئل</GoldButton>
          </View>
          <View style={styles.chips}>
            {samples.map((s) => (
              <Pressable key={s} onPress={() => ask(s)} style={styles.chip}>
                <Text style={styles.chipText}>{s}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* لما يستدل به */}
        <Section kicker="لِمَا يُستدَلُّ به" title="الأنظمة والأدلة" />
        <Pressable onPress={() => ask()} style={[styles.card, styles.goldCard]}>
          <Text style={styles.cardKicker}>✦ {brand.agentNameAr}</Text>
          <Text style={styles.cardTitle}>اسأل بكلامك، ويجيبك من نصوص الأنظمة مع رقم المادة</Text>
          <Text style={styles.cardBody}>كل جواب مستشهد بالنظام ورقم المادة، وتقدر تفتح نص المادة بضغطة.</Text>
          <Text style={styles.cardLink}>ابدأ السؤال ←</Text>
        </Pressable>
        <View style={styles.grid}>
          {evidence.map((e) => (
            <View key={e.title} style={[styles.card, styles.half]}>
              <Text style={styles.cardTitleSm}>{e.title}</Text>
              <Text style={styles.cardBody}>{e.body}</Text>
            </View>
          ))}
        </View>

        {/* لمن يستعان به */}
        <Section kicker="ولِمَن يُستعانُ به" title="خدمات قانونية" />
        {services.map((s) => (
          <Pressable key={s.kind} onPress={() => ask(serviceQuestion[s.kind])} style={styles.card}>
            <View style={styles.row}>
              <LinearGradient colors={["#f6e0aa", "#9c7230"]} style={styles.icon}>
                <Text style={styles.iconText}>{serviceIcon[s.kind]}</Text>
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitleSm}>{s.titleAr}</Text>
                <Text style={styles.cardBody}>{s.descriptionAr}</Text>
              </View>
            </View>
            <Text style={styles.serviceQ}>اسأل: {serviceQuestion[s.kind]}</Text>
          </Pressable>
        ))}
        <Text style={styles.soon}>مقدمو الخدمات الموثّقون ينضمون إلى موئل تباعاً.</Text>

        {/* الدول */}
        <Section kicker="دول الخليج" title="نبدأ بالسعودية" />
        <View style={styles.chips}>
          {countries.map((c) => (
            <View key={c.name} style={[styles.country, c.live && styles.countryLive]}>
              <Text style={[styles.countryText, c.live && { color: colors.goldHi }]}>{c.name}</Text>
              <Text style={styles.countryState}>{c.live ? "متاح" : "قريباً"}</Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Logo size={26} />
          <Text style={styles.footerTag}>{brand.taglineAr}</Text>
          <Text style={styles.disclaimer}>{brand.disclaimerAr}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Section({ kicker, title }: { kicker: string; title: string }) {
  return (
    <View style={{ marginTop: 40, marginBottom: 14 }}>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  nav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  navName: { fontFamily: fonts.display, fontSize: 22, color: colors.goldHi },
  navBtn: { borderRadius: 12, borderWidth: 1, borderColor: "rgba(217,178,106,0.45)", paddingHorizontal: 12, paddingVertical: 7 },
  navBtnText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.goldHi },
  hero: { alignItems: "center", marginTop: 36 },
  halo: {
    width: 150,
    height: 150,
    borderRadius: 75,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(217,178,106,0.35)",
    shadowColor: colors.gold,
    shadowOpacity: 0.5,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 10 },
  },
  pill: { marginTop: 26, borderRadius: 99, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: colors.card },
  pillText: { fontFamily: fonts.medium, fontSize: 12, color: colors.inkSoft },
  title: { fontFamily: fonts.displayHeavy, fontSize: 76, lineHeight: 120, color: colors.gold, marginTop: 4 },
  tagline: { fontFamily: fonts.medium, fontSize: 20, lineHeight: 34, color: colors.ink, textAlign: "center" },
  taglineEn: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkDim, marginTop: 6, letterSpacing: 1 },
  searchBox: {
    alignSelf: "stretch",
    marginTop: 26,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(217,178,106,0.35)",
    backgroundColor: colors.cardStrong,
  },
  searchInput: { flex: 1, minWidth: 0, fontFamily: fonts.regular, fontSize: 15, color: colors.ink, paddingHorizontal: 10, paddingVertical: 10, textAlign: "right" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14, justifyContent: "center" },
  chip: { borderRadius: 99, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: colors.card },
  chipText: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.inkSoft },
  kicker: { fontFamily: fonts.semibold, fontSize: 13, color: colors.gold, textAlign: "left" },
  sectionTitle: { fontFamily: fonts.display, fontSize: 28, lineHeight: 42, color: colors.ink, textAlign: "left" },
  card: { borderRadius: 22, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, padding: 18, marginBottom: 12 },
  goldCard: { borderColor: "rgba(217,178,106,0.4)", backgroundColor: "rgba(217,178,106,0.07)" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  half: { flexBasis: "47%", flexGrow: 1, marginBottom: 0 },
  cardKicker: { fontFamily: fonts.semibold, fontSize: 13, color: colors.gold, textAlign: "left" },
  cardTitle: { fontFamily: fonts.display, fontSize: 19, lineHeight: 31, color: colors.ink, marginTop: 8, textAlign: "left" },
  cardTitleSm: { fontFamily: fonts.bold, fontSize: 16.5, lineHeight: 26, color: colors.ink, textAlign: "left" },
  cardBody: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: colors.inkSoft, marginTop: 4, textAlign: "left" },
  cardLink: { fontFamily: fonts.bold, fontSize: 14, color: colors.goldHi, marginTop: 12, textAlign: "left" },
  icon: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  iconText: { fontFamily: fonts.bold, fontSize: 18, color: colors.bg },
  serviceQ: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 21, color: colors.gold, marginTop: 12, textAlign: "left" },
  soon: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.inkDim, textAlign: "center", marginTop: 2 },
  country: { borderRadius: 16, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 16, paddingVertical: 10, alignItems: "center", backgroundColor: colors.card, minWidth: 96 },
  countryLive: { borderColor: "rgba(217,178,106,0.5)", backgroundColor: "rgba(217,178,106,0.08)" },
  countryText: { fontFamily: fonts.bold, fontSize: 15, color: colors.inkSoft },
  countryState: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkDim, marginTop: 2 },
  footer: { alignItems: "center", marginTop: 48, gap: 8 },
  footerTag: { fontFamily: fonts.medium, fontSize: 14, color: colors.inkSoft },
  disclaimer: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkDim, textAlign: "center" },
});
