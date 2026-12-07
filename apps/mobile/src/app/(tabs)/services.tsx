import { services } from "@mawil/shared";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon from "../../components/Icon";
import { Card, TabTitle } from "../../components/ui";
import { colors, fonts, rtl } from "../../lib/theme";

export default function Services() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top + 18, paddingBottom: 40, paddingHorizontal: 20, gap: 12 }}>
      <TabTitle title="الخدمات" sub="لِمَن يُستعان به: مختصون موثّقون في دول الخليج." />
      {services.map((sv) => (
        <Card key={sv.kind} onPress={() => router.push({ pathname: "/service/[kind]", params: { kind: sv.kind } })} style={st.card}>
          <View style={{ flex: 1 }}>
            <Text style={st.title}>{sv.titleAr}</Text>
            <Text style={st.body}>{sv.descriptionAr}</Text>
          </View>
          <Icon name="chevron" size={20} color={colors.mauve} />
        </Card>
      ))}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { ...rtl, fontFamily: fonts.bold, fontSize: 18, lineHeight: 30, color: colors.ink },
  body: { ...rtl, fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: colors.inkSoft },
});
