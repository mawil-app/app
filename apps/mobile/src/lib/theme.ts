/** ألوان وخطوط موئل في التطبيق: نفس هوية الموقع */
export const colors = {
  bg: "#f8f7f3",
  bg2: "#ffffff",
  ivory: "#f3eee4",
  ink: "#141a38",
  inkSoft: "#343b5e",
  inkDim: "#5d5880",
  brand: "#34477f",
  brandHi: "#4a5e9c",
  brandLo: "#1e2648",
  mauve: "#8c84a6",
  lav: "#b7add0",
  lavSoft: "rgba(183,173,208,0.22)",
  line: "rgba(20,26,56,0.09)",
  danger: "#b42318",
} as const;

export const fonts = {
  regular: "IBMPlexSansArabic_400Regular",
  medium: "IBMPlexSansArabic_500Medium",
  semibold: "IBMPlexSansArabic_600SemiBold",
  bold: "IBMPlexSansArabic_700Bold",
  brand: "Alexandria_700Bold",
} as const;

/** ظل البطاقات الخفيف */
export const shadow = {
  shadowColor: "#141a38",
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
} as const;

/** نص عربي يبدأ من اليمين */
export const rtl = { textAlign: "left", writingDirection: "rtl" } as const;
