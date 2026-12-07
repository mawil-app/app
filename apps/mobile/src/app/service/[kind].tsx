import { arbitrationModes, serviceFields, serviceModes, services, type ProviderKind } from "@mawil/shared";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon from "../../components/Icon";
import { Card, Header } from "../../components/ui";
import { openAsk } from "../../lib/nav";
import { colors, fonts, rtl } from "../../lib/theme";
import { openSite } from "../../lib/web";

const askAbout: Record<ProviderKind, string> = {
  lawyer: "ما حقوق العامل إذا فُصل دون سبب مشروع؟",
  translator: "هل يشترط نظام الشركات أن تكون عقود الشركة ووثائقها باللغة العربية؟",
  arbitrator: "ما شروط صحة اتفاق التحكيم؟",
  formation: "ما أنواع الشركات في نظام الشركات وما الفرق بينها؟",
};

export default function Service() {
  const { kind } = useLocalSearchParams<{ kind: ProviderKind }>();
  const insets = useSafeAreaInsets();
  const sv = services.find((x) => x.kind === kind) ?? services[0];
  const modes = sv.kind === "arbitrator" ? arbitrationModes : serviceModes;
  const fields = serviceFields[sv.kind].fields;

  const go = (mode: string) =>
    mode === "clause"
      ? openAsk("ساعدني في صياغة شرط تحكيم سليم لعقد تجاري وفق نظام التحكيم السعودي")
      : openSite(`/services/${sv.kind}/${mode}/sa`);

  return (
    <View style={{ flex: 1 }}>
      <Header title={sv.titleAr} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 30, gap: 14 }}>
        <Text style={st.title}>{sv.titleAr}</Text>
        <Text style={st.lead}>{sv.descriptionAr}</Text>

        <View style={{ gap: 10, marginTop: 6 }}>
          {modes.map((m) => (
            <Card key={m.id} onPress={() => go(m.id)} style={st.mode}>
              <View style={{ flex: 1 }}>
                <Text style={st.modeTitle}>{m.titleAr}</Text>
                <Text style={st.modeBody}>{m.descriptionAr}</Text>
              </View>
              <Icon name={m.id === "clause" ? "spark" : "chevron"} size={20} color={colors.brand} />
            </Card>
          ))}
        </View>

        <Text style={st.section}>نطابقك مع المختص بحسب</Text>
        <View style={st.tags}>
          {fields.map((f) => (
            <Text key={f.id} style={st.tag}>
              {f.labelAr}
            </Text>
          ))}
        </View>

        <Card onPress={() => openAsk(askAbout[sv.kind])} style={[st.mode, { backgroundColor: colors.ivory, marginTop: 8 }]}>
          <Icon name="spark" size={20} color={colors.brand} />
          <View style={{ flex: 1 }}>
            <Text style={st.modeTitle}>ابدأ بسؤال</Text>
            <Text style={st.modeBody}>{askAbout[sv.kind]}</Text>
          </View>
        </Card>
        <Text style={st.note}>تقديم الطلبات ومتابعتها يتم عبر حسابك في موئل.</Text>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  title: { ...rtl, fontFamily: fonts.bold, fontSize: 26, lineHeight: 40, color: colors.ink },
  lead: { ...rtl, fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 26, color: colors.inkSoft },
  mode: { flexDirection: "row", alignItems: "center", gap: 12 },
  modeTitle: { ...rtl, fontFamily: fonts.bold, fontSize: 16.5, lineHeight: 27, color: colors.brand },
  modeBody: { ...rtl, fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 22, color: colors.inkSoft },
  section: { ...rtl, fontFamily: fonts.bold, fontSize: 15, color: colors.ink, marginTop: 12 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { fontFamily: fonts.medium, fontSize: 13, color: colors.inkSoft, backgroundColor: colors.lavSoft, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, overflow: "hidden" },
  note: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkDim, textAlign: "center", marginTop: 6 },
});
