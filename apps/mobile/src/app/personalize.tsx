import { goalOptions, usageOptions, type Usage } from "@mawil/shared";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../components/AuthProvider";
import Icon from "../components/Icon";
import { Button, Header, Notice } from "../components/ui";
import { getSupabase } from "../lib/supabase";
import { colors, fonts, rtl } from "../lib/theme";

/** «لنتعرّف عليك»: كيف تصف نفسك؟ وماذا تود أن تحقق؟ */
export default function Personalize() {
  const insets = useSafeAreaInsets();
  const { user, profile, refresh } = useAuth();
  const [usage, setUsage] = useState<Usage | null>(profile?.usage ?? null);
  const [goals, setGoals] = useState<string[]>(profile?.goals ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toggle = (g: string) => setGoals((x) => (x.includes(g) ? x.filter((v) => v !== g) : [...x, g]));

  async function save(skip = false) {
    if (!user) return router.back();
    setBusy(true);
    const db = await getSupabase();
    const now = new Date().toISOString();
    const { error: e } = await db!.from("profiles").update(skip ? { personalized_at: now } : { usage, goals, personalized_at: now }).eq("id", user.id);
    await refresh();
    setBusy(false);
    if (e) return setError("تعذّر الحفظ. حاول مرة أخرى.");
    router.back();
  }

  return (
    <View style={{ flex: 1 }}>
      <Header
        title="لنتعرّف عليك"
        right={
          <Pressable onPress={() => save(true)} hitSlop={10} style={{ width: 38 }}>
            <Text style={st.skip}>تخطي</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 30, gap: 12 }}>
        <Text style={st.h}>كيف تصف نفسك؟</Text>
        <Text style={st.p}>نكيّف الاقتراحات والأسئلة بحسب اختيارك، ولا يقيّد ذلك وصولك لأي جزء من موئل.</Text>
        {usageOptions.map((o) => {
          const on = usage === o.id;
          return (
            <Pressable key={o.id} onPress={() => setUsage(o.id)} style={[st.opt, on && st.optOn]}>
              <View style={[st.radio, on && { borderColor: colors.brand, backgroundColor: colors.brand }]}>{on && <View style={st.dot} />}</View>
              <View style={{ flex: 1 }}>
                <Text style={st.optTitle}>{o.titleAr}</Text>
                {o.hintAr ? <Text style={st.optHint}>{o.hintAr}</Text> : null}
              </View>
            </Pressable>
          );
        })}

        <Text style={[st.h, { marginTop: 18 }]}>ماذا تود أن تحقق؟</Text>
        <Text style={st.p}>يمكنك اختيار أكثر من هدف.</Text>
        <View style={st.goals}>
          {goalOptions.map((o) => {
            const on = goals.includes(o.id);
            return (
              <Pressable key={o.id} onPress={() => toggle(o.id)} style={[st.goal, on && st.goalOn]}>
                {on && <Icon name="check" size={15} color={colors.ivory} stroke={2.2} />}
                <Text style={[st.goalText, on && { color: colors.ivory }]}>{o.titleAr}</Text>
              </Pressable>
            );
          })}
        </View>
        {error && <Notice text={error} />}
        <View style={{ marginTop: 10 }}>
          <Button label={busy ? "جارٍ الحفظ…" : "احفظ"} onPress={() => save()} />
        </View>
        <Text style={st.note}>تستطيع تعديل اختياراتك لاحقاً من «حسابي».</Text>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  skip: { fontFamily: fonts.medium, fontSize: 14, color: colors.inkDim },
  h: { ...rtl, fontFamily: fonts.bold, fontSize: 22, lineHeight: 36, color: colors.ink },
  p: { ...rtl, fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: colors.inkSoft, marginBottom: 4 },
  opt: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 18, backgroundColor: colors.bg2, borderWidth: 1, borderColor: colors.line, padding: 14 },
  optOn: { borderColor: colors.brand, backgroundColor: colors.lavSoft },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.lav, alignItems: "center", justifyContent: "center" },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.ivory },
  optTitle: { ...rtl, fontFamily: fonts.semibold, fontSize: 15.5, color: colors.ink },
  optHint: { ...rtl, fontFamily: fonts.regular, fontSize: 12.5, color: colors.inkDim },
  goals: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  goal: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 99, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bg2, paddingHorizontal: 14, paddingVertical: 10 },
  goalOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  goalText: { fontFamily: fonts.medium, fontSize: 14, color: colors.ink },
  note: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkDim, textAlign: "center" },
});
