/** Root of the app: sign-in state, then either the sign-in screen or the signed-in screens. */
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack, useRouter, useSegments, type Href } from "expo-router";
import * as Notifications from "expo-notifications";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "@/lib/auth";
import { C } from "@/lib/theme";
import { registerForPush, routeOf } from "@/lib/push";

function Gate() {
  const { user, ready } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  // Keep signed-out people on the sign-in screen and signed-in people out of it.
  useEffect(() => {
    if (!ready) return;
    const onLogin = segments[0] === "login";
    if (!user && !onLogin) router.replace("/login");
    else if (user && onLogin) router.replace("/");
  }, [ready, user, segments, router]);

  // Signed in: give the server this phone's push token (asks permission the first time).
  const userId = user?.id;
  useEffect(() => { if (userId) void registerForPush(); }, [userId]);

  // A tapped notification opens the screen it is about.
  const tapped = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!ready || !user) return;
    const to = routeOf(tapped);
    if (!to || tapped?.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    router.push(to as Href);
    Notifications.clearLastNotificationResponse();
  }, [tapped, ready, user, router]);

  if (!ready) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.navy }}><ActivityIndicator size="large" color="#fff" /></View>;
  const header = { headerStyle: { backgroundColor: C.white }, headerTintColor: C.ink, headerTitleStyle: { fontWeight: "700" as const }, headerShadowVisible: false, headerBackTitle: "Back", contentStyle: { backgroundColor: C.canvas } };
  return (
    <Stack screenOptions={header}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="leave-apply" options={{ title: "Apply for leave" }} />
      <Stack.Screen name="payslip/[id]" options={{ title: "Payslip" }} />
      <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
      <Stack.Screen name="announcements" options={{ title: "Announcements" }} />
      <Stack.Screen name="approvals" options={{ title: "Approvals" }} />
      <Stack.Screen name="requests" options={{ title: "Requests" }} />
      <Stack.Screen name="attendance-request" options={{ title: "Missed punch / WFH" }} />
      <Stack.Screen name="roster" options={{ title: "My roster" }} />
      <Stack.Screen name="team" options={{ title: "My team today" }} />
      <Stack.Screen name="change-password" options={{ title: "Change password" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <Gate />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
