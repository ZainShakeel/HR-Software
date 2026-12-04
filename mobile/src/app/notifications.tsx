import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ago, api, type Notice } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Card, Empty, IconTile, LoadState, Screen, type Tone } from "@/components/ui";
import { C } from "@/lib/theme";

const LOOK: Record<string, { icon: React.ComponentProps<typeof IconTile>["name"]; tone: Tone }> = {
  SUCCESS: { icon: "checkmark-circle-outline", tone: "green" }, WARNING: { icon: "alert-circle-outline", tone: "amber" }, ACTION: { icon: "hand-left-outline", tone: "violet" }, INFO: { icon: "information-circle-outline", tone: "brand" },
};

export default function Notifications() {
  const { data, error, loading, refreshing, reload } = useLoad<{ notifications: Notice[] }>("notifications");
  // Opening the list counts as reading it.
  useEffect(() => { if (data?.notifications.some((n) => !n.read)) api("notifications/read", { method: "POST" }).catch(() => {}); }, [data]);
  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      {!data ? <LoadState loading={loading} error={error} onRetry={() => reload()} /> : data.notifications.length === 0
        ? <Empty icon="notifications-off-outline" title="No notifications" text="Approvals, payslips and reminders show up here." />
        : data.notifications.map((n) => {
          const look = LOOK[n.type] ?? LOOK.INFO!;
          return (
            <Card key={n.id} style={[st.row, !n.read && st.unread]}>
              <IconTile name={look.icon} tone={look.tone} size={40} />
              <View style={{ flex: 1 }}>
                <Text style={st.title}>{n.title}</Text>
                {!!n.body && <Text style={st.body}>{n.body}</Text>}
                <Text style={st.time}>{ago(n.createdAt)}</Text>
              </View>
            </Card>
          );
        })}
    </Screen>
  );
}
const st = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  unread: { borderColor: "#C9CEFA", backgroundColor: "#FAFAFF" },
  title: { fontSize: 15, fontWeight: "700", color: C.ink },
  body: { marginTop: 3, fontSize: 14, color: C.muted, lineHeight: 20 },
  time: { marginTop: 6, fontSize: 12.5, color: "#9AA0B8" },
});
