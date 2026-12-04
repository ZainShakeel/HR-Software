import { StyleSheet, Text, View } from "react-native";
import { ago, type Announcement } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Card, Empty, LoadState, Screen } from "@/components/ui";
import { C } from "@/lib/theme";

export default function Announcements() {
  const { data, error, loading, refreshing, reload } = useLoad<{ announcements: Announcement[] }>("announcements");
  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      {!data ? <LoadState loading={loading} error={error} onRetry={() => reload()} /> : data.announcements.length === 0
        ? <Empty icon="megaphone-outline" title="No announcements" text="News from your company appears here." />
        : data.announcements.map((a) => (
          <Card key={a.id}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>{a.pinned && <Badge label="Pinned" tone="brand" />}<Text style={st.title}>{a.title}</Text></View>
            <Text style={st.body}>{a.body}</Text>
            <Text style={st.meta}>{a.author ? `${a.author} · ` : ""}{ago(a.publishedAt)}</Text>
          </Card>
        ))}
    </Screen>
  );
}
const st = StyleSheet.create({
  title: { flex: 1, fontSize: 16, fontWeight: "700", color: C.ink },
  body: { marginTop: 8, fontSize: 14.5, color: C.ink, lineHeight: 21 },
  meta: { marginTop: 10, fontSize: 12.5, color: "#9AA0B8" },
});
