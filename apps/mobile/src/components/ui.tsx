import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, rtl, shadow } from "../lib/theme";
import Icon from "./Icon";

/** رأس الشاشات الداخلية: زر رجوع وعنوان */
export function Header({ title, right }: { title: string; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: insets.top + 6 }]}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        hitSlop={12}
        accessibilityLabel="رجوع"
        style={s.back}
      >
        <Icon name="back" size={20} color={colors.ink} />
      </Pressable>
      <Text numberOfLines={1} style={s.headerTitle}>
        {title}
      </Text>
      {right ?? <View style={{ width: 38 }} />}
    </View>
  );
}

/** عنوان الشاشات الرئيسية (التبويبات) */
export function TabTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={s.tabTitle}>{title}</Text>
      {sub ? <Text style={s.tabSub}>{sub}</Text> : null}
    </View>
  );
}

export function Card({ children, onPress, style }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  if (!onPress) return <View style={[s.card, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.card, style, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}>
      {children}
    </Pressable>
  );
}

export function Chip({ label, active, muted, onPress }: { label: string; active?: boolean; muted?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[s.chip, active && s.chipOn, muted && { opacity: 0.55 }]}
    >
      <Text style={[s.chipText, active && { color: colors.ivory }]}>{label}</Text>
    </Pressable>
  );
}

export function Button({ label, onPress, ghost, icon }: { label: string; onPress: () => void; ghost?: boolean; icon?: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.btn, ghost && s.btnGhost, pressed && { opacity: 0.85 }]}
    >
      <Text style={[s.btnText, ghost && { color: colors.brand }]}>{label}</Text>
      {icon}
    </Pressable>
  );
}

export const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 10,
    backgroundColor: colors.bg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  back: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg2, ...shadow },
  headerTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 17, color: colors.ink, textAlign: "center" },
  tabTitle: { ...rtl, fontFamily: fonts.bold, fontSize: 28, lineHeight: 44, color: colors.ink },
  tabSub: { ...rtl, fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 24, color: colors.inkSoft },
  card: { backgroundColor: colors.bg2, borderRadius: 22, padding: 18, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, ...shadow },
  chip: { borderRadius: 99, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.ivory },
  chipOn: { backgroundColor: colors.brand },
  chipText: { fontFamily: fonts.medium, fontSize: 13.5, color: colors.inkSoft },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    backgroundColor: colors.brand,
  },
  btnGhost: { backgroundColor: colors.lavSoft },
  btnText: { fontFamily: fonts.semibold, fontSize: 15.5, color: colors.ivory },
});

/** حقل إدخال بعنوان */
export function Field({
  label,
  value,
  onChangeText,
  secure,
  email,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  secure?: boolean;
  email?: boolean;
  placeholder?: string;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={f.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secure}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={email ? "email-address" : "default"}
        textContentType={email ? "emailAddress" : secure ? "password" : "name"}
        autoComplete={email ? "email" : secure ? "password" : "name"}
        placeholder={placeholder}
        placeholderTextColor={colors.mauve}
        style={[f.input, (email || secure) && { textAlign: "left", writingDirection: "ltr" }]}
      />
    </View>
  );
}

export function Notice({ text, ok }: { text: string; ok?: boolean }) {
  return <Text style={[f.notice, ok ? { backgroundColor: "#e8f5ee", color: "#1d6b46" } : { backgroundColor: "#fdecea", color: colors.danger }]}>{text}</Text>;
}

const f = StyleSheet.create({
  label: { ...rtl, fontFamily: fonts.medium, fontSize: 14, color: colors.inkSoft },
  input: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: colors.bg2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 15.5,
    color: colors.ink,
    textAlign: "right",
  },
  notice: { ...rtl, fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, borderRadius: 14, padding: 12, overflow: "hidden" },
});
