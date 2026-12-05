/**
 * Push notifications: asks permission, gets this phone's Expo push token and hands it to the server.
 * Everything here is best-effort: if the phone has no Google services, the person says no, or the app was
 * built without Firebase, the app simply carries on without push.
 */
import { Platform } from "react-native";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { api } from "./api";

// Show notifications that arrive while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

let current: string | null = null;

/** Call once the person is signed in. Returns the token, or null when push is not available. */
export async function registerForPush(): Promise<string | null> {
  try {
    if (Platform.OS === "web" || !Device.isDevice) return null;
    if (Platform.OS === "android") {
      // The channel must exist before Android shows the permission question.
      await Notifications.setNotificationChannelAsync("default", { name: "NexHR", importance: Notifications.AndroidImportance.HIGH, vibrationPattern: [0, 250, 250, 250], lightColor: "#2F4BFF" });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== "granted") return null;
    const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    if (!projectId) return null;
    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    await api("push/register", { body: { token, platform: Platform.OS } });
    current = token;
    return token;
  } catch {
    return null; // no Firebase in this build, no network, or the phone cannot receive push
  }
}

/** Call before signing out, while the session is still valid, so this phone stops getting that person's notifications. */
export async function unregisterPush(): Promise<void> {
  if (!current) return;
  const token = current;
  current = null;
  try { await api("push/unregister", { body: { token } }); } catch { /* the server drops dead tokens by itself */ }
}

/** The screen a tapped notification asks for (set by the server), if any. */
export function routeOf(response: Notifications.NotificationResponse | null | undefined): string | null {
  const url = response?.notification.request.content.data?.url;
  return typeof url === "string" && url.startsWith("/") ? url : null;
}
