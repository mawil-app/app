import { Tabs } from "expo-router";
import { Platform, StyleSheet } from "react-native";
import Icon, { type IconName } from "../../components/Icon";
import { colors, fonts } from "../../lib/theme";

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ color }: { color: unknown }) => <Icon name={icon} size={25} color={String(color)} />,
});

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.mauve,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11.5 },
        tabBarStyle: { backgroundColor: colors.bg2, borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth, ...(Platform.OS === "web" ? { height: 64, paddingBottom: 8 } : {}) },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={tab("الرئيسية", "home")} />
      <Tabs.Screen name="library" options={tab("المكتبة", "library")} />
      <Tabs.Screen name="services" options={tab("الخدمات", "services")} />
      <Tabs.Screen name="about" options={tab("عن موئل", "about")} />
    </Tabs>
  );
}
