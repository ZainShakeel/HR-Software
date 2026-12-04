import type { ColorValue } from "react-native";
import { Tabs } from "expo-router/js-tabs";
import { Ionicons } from "@expo/vector-icons";
import { C } from "@/lib/theme";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
const icon = (on: IconName, off: IconName) => ({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) => <Ionicons name={focused ? on : off} size={size} color={color as string} />;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: C.brand, tabBarInactiveTintColor: "#8A90A8", tabBarLabelStyle: { fontSize: 11.5, fontWeight: "600" },
      tabBarStyle: { backgroundColor: C.white, borderTopColor: C.line }, headerStyle: { backgroundColor: C.white }, headerTitleStyle: { fontWeight: "700", color: C.ink }, headerShadowVisible: false,
      sceneStyle: { backgroundColor: C.canvas },
    }}>
      <Tabs.Screen name="index" options={{ title: "Home", headerShown: false, tabBarIcon: icon("home", "home-outline") }} />
      <Tabs.Screen name="attendance" options={{ title: "Attendance", tabBarIcon: icon("time", "time-outline") }} />
      <Tabs.Screen name="leave" options={{ title: "Leave", tabBarIcon: icon("calendar", "calendar-outline") }} />
      <Tabs.Screen name="payslips" options={{ title: "Payslips", tabBarIcon: icon("wallet", "wallet-outline") }} />
      <Tabs.Screen name="more" options={{ title: "More", tabBarIcon: icon("grid", "grid-outline") }} />
    </Tabs>
  );
}
