/** Leave requests from the manager's team that are waiting for a decision. */
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { api, day, type Approval } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Button, Card, Empty, Field, LoadState, Notice, Screen } from "@/components/ui";
import { C } from "@/lib/theme";

export default function Approvals() {
  const { data, error, loading, refreshing, reload } = useLoad<{ leave: Approval[] }>("approvals");
  const [rejecting, setRejecting] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ text: string; tone: "green" | "red" } | null>(null);

  const decide = async (id: string, approve: boolean) => {
    if (!approve && !note.trim()) { setMsg({ text: "Please add a short note so the employee knows why.", tone: "red" }); return; }
    setBusy(id + approve); setMsg(null);
    try {
      const r = await api<{ message: string }>(`approvals/leave/${id}`, { body: { approve, note: approve ? undefined : note.trim() } });
      setMsg({ text: r.message, tone: "green" }); setRejecting(""); setNote(""); await reload();
    } catch (e) { setMsg({ text: e instanceof Error ? e.message : "Could not save the decision.", tone: "red" }); }
    finally { setBusy(""); }
  };

  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      {!data ? <LoadState loading={loading} error={error} onRetry={() => reload()} /> : data.leave.length === 0
        ? <Empty icon="checkmark-done-outline" title="All caught up" text="No leave requests are waiting for you." />
        : data.leave.map((r) => (
          <Card key={r.id}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={st.name}>{r.employee}</Text>
                {!!r.designation && <Text style={st.sub}>{r.designation}</Text>}
              </View>
              <Badge label={r.type} tone="blue" />
            </View>
            <Text style={st.dates}>{r.startDate === r.endDate ? day(r.startDate) : `${day(r.startDate, false)} to ${day(r.endDate)}`} · {r.isHalfDay ? "half day" : `${r.days} day${r.days === 1 ? "" : "s"}`}</Text>
            <Text style={st.reason}>{r.reason}</Text>
            {rejecting === r.id ? (
              <View style={{ marginTop: 12 }}>
                <Field label="Note for the employee" value={note} onChangeText={setNote} placeholder="Why it cannot be approved" multiline maxLength={300} />
                <View style={st.actions}><View style={{ flex: 1 }}><Button label="Back" variant="outline" small onPress={() => { setRejecting(""); setNote(""); }} /></View><View style={{ flex: 1 }}><Button label="Reject" variant="danger" small onPress={() => decide(r.id, false)} loading={busy === r.id + false} /></View></View>
              </View>
            ) : (
              <View style={[st.actions, { marginTop: 14 }]}>
                <View style={{ flex: 1 }}><Button label="Reject" variant="outline" small icon="close-outline" onPress={() => { setRejecting(r.id); setNote(""); setMsg(null); }} /></View>
                <View style={{ flex: 1 }}><Button label="Approve" small icon="checkmark-outline" onPress={() => decide(r.id, true)} loading={busy === r.id + true} /></View>
              </View>
            )}
          </Card>
        ))}
    </Screen>
  );
}
const st = StyleSheet.create({
  name: { fontSize: 16, fontWeight: "700", color: C.ink },
  sub: { marginTop: 1, fontSize: 13.5, color: C.muted },
  dates: { marginTop: 10, fontSize: 14.5, fontWeight: "600", color: C.ink },
  reason: { marginTop: 6, fontSize: 14, color: C.muted, lineHeight: 20 },
  actions: { flexDirection: "row", gap: 10 },
});
