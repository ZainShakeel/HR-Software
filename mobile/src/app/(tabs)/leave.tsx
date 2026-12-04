/** Leave balances and my requests. */
import { useState } from "react";
import { Alert, Platform, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { api, day, type LeaveOverview, type LeaveRequest } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Button, Card, Empty, LoadState, Notice, Screen, SectionTitle, toneOf } from "@/components/ui";
import { C } from "@/lib/theme";

const nice = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
/** Yes/no question that also works in a browser. */
const confirm = (title: string, text: string, onYes: () => void) => {
  if (Platform.OS === "web") { if (globalThis.confirm?.(`${title}\n\n${text}`)) onYes(); return; }
  Alert.alert(title, text, [{ text: "No", style: "cancel" }, { text: "Yes", style: "destructive", onPress: onYes }]);
};

export default function Leave() {
  const router = useRouter();
  const { data, error, loading, refreshing, reload } = useLoad<LeaveOverview>("leave");
  const [msg, setMsg] = useState<{ text: string; tone: "green" | "red" } | null>(null);
  const [busyId, setBusyId] = useState("");

  const cancel = (r: LeaveRequest) => confirm("Cancel this request?", `${r.type}, ${day(r.startDate)}`, async () => {
    setBusyId(r.id); setMsg(null);
    try { const res = await api<{ message: string }>(`leave/${r.id}/cancel`, { method: "POST" }); setMsg({ text: res.message, tone: "green" }); await reload(); }
    catch (e) { setMsg({ text: e instanceof Error ? e.message : "Could not cancel.", tone: "red" }); }
    finally { setBusyId(""); }
  });

  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      <Button label="Apply for leave" icon="add-circle-outline" onPress={() => router.push("/leave-apply")} />
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      {!data ? <LoadState loading={loading} error={error} onRetry={() => reload()} /> : (
        <>
          <SectionTitle>Balances{data.year ? ` · ${data.year}` : ""}</SectionTitle>
          {data.balances.length === 0 ? <Empty icon="calendar-outline" title="No leave types yet" text="Your HR team has not set up leave for your account." /> : (
            <Card style={{ gap: 14 }}>
              {data.balances.map((b) => (
                <View key={b.leaveTypeId}>
                  <View style={st.balRow}><View style={[st.dot, { backgroundColor: b.color }]} /><Text style={st.balName}>{b.name}</Text><Text style={st.balValue}><Text style={{ fontWeight: "800", color: C.ink }}>{b.available}</Text> of {b.total} left</Text></View>
                  <View style={st.track}><View style={[st.fill, { backgroundColor: b.color, width: `${b.total > 0 ? Math.max(0, Math.min(100, (b.available / b.total) * 100)) : 0}%` }]} /></View>
                  {b.pending > 0 && <Text style={st.pending}>{b.pending} day{b.pending === 1 ? "" : "s"} waiting for approval</Text>}
                </View>
              ))}
            </Card>
          )}
          <SectionTitle>My requests</SectionTitle>
          {data.requests.length === 0 ? <Empty icon="document-text-outline" title="No requests yet" text="Requests you send appear here with their status." /> : data.requests.map((r) => (
            <Card key={r.id}>
              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={st.reqTitle}>{r.type}</Text>
                  <Text style={st.reqSub}>{r.startDate === r.endDate ? day(r.startDate) : `${day(r.startDate, false)} to ${day(r.endDate)}`} · {r.isHalfDay ? "half day" : `${r.days} day${r.days === 1 ? "" : "s"}`}</Text>
                </View>
                <Badge label={nice(r.status)} tone={toneOf(r.status)} />
              </View>
              <Text style={st.reason} numberOfLines={3}>{r.reason}</Text>
              {!!r.decisionNote && <Text style={st.note}>Note from {r.decidedBy ?? "approver"}: {r.decisionNote}</Text>}
              {r.status === "PENDING" && <View style={{ marginTop: 12, alignSelf: "flex-start" }}><Button label="Cancel request" variant="outline" small onPress={() => cancel(r)} loading={busyId === r.id} /></View>}
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  balRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  balName: { flex: 1, fontSize: 15, fontWeight: "600", color: C.ink },
  balValue: { fontSize: 14, color: C.muted },
  track: { marginTop: 8, height: 7, borderRadius: 4, backgroundColor: "#EEF0F6", overflow: "hidden" },
  fill: { height: 7, borderRadius: 4 },
  pending: { marginTop: 5, fontSize: 12.5, color: C.amber, fontWeight: "600" },
  reqTitle: { fontSize: 16, fontWeight: "700", color: C.ink },
  reqSub: { marginTop: 2, fontSize: 13.5, color: C.muted },
  reason: { marginTop: 8, fontSize: 14, color: C.ink, lineHeight: 20 },
  note: { marginTop: 8, fontSize: 13.5, color: C.muted, fontStyle: "italic" },
});
