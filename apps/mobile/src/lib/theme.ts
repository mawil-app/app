/** ألوان وخطوط موئل في التطبيق (نفس هوية الموقع) */
export const colors = {
  bg: "#050d0c",
  bg2: "#0a1715",
  card: "rgba(255,255,255,0.045)",
  cardStrong: "rgba(255,255,255,0.08)",
  line: "rgba(255,255,255,0.10)",
  ink: "#f3ede1",
  inkSoft: "#b9b3a6",
  inkDim: "#7d786e",
  gold: "#d9b26a",
  goldHi: "#f6e0aa",
  goldLo: "#9c7230",
  emerald: "#1f6b5c",
  danger: "#f2a7a7",
} as const;

export const goldGradient = [colors.goldHi, "#d4a556", colors.goldLo] as const;

export const fonts = {
  regular: "IBMPlexSansArabic_400Regular",
  medium: "IBMPlexSansArabic_500Medium",
  semibold: "IBMPlexSansArabic_600SemiBold",
  bold: "IBMPlexSansArabic_700Bold",
  display: "Alexandria_700Bold",
  displayHeavy: "Alexandria_800ExtraBold",
} as const;
