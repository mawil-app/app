import { Alexandria_700Bold } from "@expo-google-fonts/alexandria/700Bold";
import { IBMPlexSansArabic_400Regular } from "@expo-google-fonts/ibm-plex-sans-arabic/400Regular";
import { IBMPlexSansArabic_500Medium } from "@expo-google-fonts/ibm-plex-sans-arabic/500Medium";
import { IBMPlexSansArabic_600SemiBold } from "@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold";
import { IBMPlexSansArabic_700Bold } from "@expo-google-fonts/ibm-plex-sans-arabic/700Bold";
import { useFonts } from "expo-font";
import { router, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { I18nManager, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AuthProvider, { useAuth } from "../components/AuthProvider";
import { colors } from "../lib/theme";

// موئل تطبيق عربي: الاتجاه من اليمين لليسار دائماً
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
    Alexandria_700Bold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <AuthProvider>
      <View style={{ flex: 1, backgroundColor: colors.bg, direction: "rtl" }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: "slide_from_left" }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="ask" options={{ animation: "slide_from_bottom" }} />
          <Stack.Screen name="login" options={{ presentation: "modal" }} />
          <Stack.Screen name="signup" options={{ presentation: "modal" }} />
          <Stack.Screen name="personalize" options={{ presentation: "modal" }} />
        </Stack>
        <PersonalizeGate />
        <StatusBar style="dark" />
      </View>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

/** يعرض «لنتعرّف عليك» مرة واحدة لكل حساب لم يكمل التخصيص */
function PersonalizeGate() {
  const { ready, profile } = useAuth();
  const shown = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !profile || profile.personalized_at || profile.suspended || shown.current === profile.id) return;
    shown.current = profile.id;
    const t = setTimeout(() => router.push("/personalize"), 600);
    return () => clearTimeout(t);
  }, [ready, profile]);
  return null;
}
