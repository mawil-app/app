import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, type ViewStyle } from "react-native";
import { colors, fonts, goldGradient } from "../lib/theme";

export default function GoldButton({
  children,
  onPress,
  disabled,
  style,
}: {
  children: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [style, { opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }]}
    >
      <LinearGradient colors={goldGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
        {typeof children === "string" ? <Text style={styles.label}>{children}</Text> : children}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: 14, paddingHorizontal: 18, minHeight: 48, alignItems: "center", justifyContent: "center" },
  label: { fontFamily: fonts.bold, fontSize: 15, color: colors.bg },
});
