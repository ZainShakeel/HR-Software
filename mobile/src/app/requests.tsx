/** Company-defined requests (ID card, salary certificate, equipment ...): send one, follow it, and decide your team's. */
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { api, day, money, todayYmd, ago } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Button, Card, Empty, Field, LoadState, Notice, Screen, toneOf } from "@/components/ui";
import { C } from "@/lib/theme";

interface RType { id: string; name: string; description: string | null; approver: string; askDates: boolean; askAmount: boolean; extraLabel: string | null }
interface Req { id: string; type: string; status: string; details: string; startDate: string | null; endDate: string | null; amount: number | null; extraLabel: string | null; extra: string | null; decidedBy: string | null; decisionNote: string | null; createdAt: string; employee: string | null; designation: string | null; stage?: string | null }
interface Data { currency: string; types: RType[]; mine: Req[]; toApprove: Req[] }

const STATUS: Record<string, string> = { PENDING: "Pending", APPROVED: "Approved", REJECTED: "Rejected", CANCELLED: "Cancelled" };
const valid = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T00:00:00Z`).getTime());

export default function Requests() {
  const { data, error, loading, refreshing, reload } = useLoad<Data>("requests");
  const [view, setView] = useState<"mine" | "approve">("mine");
  const [adding, setAdding] = useState(false);
  const [typeId, setTypeId] = useState("");
  const [details, setDetails] = useState("");
  const [start, setStart] = useState(todayYmd());
  const [end, setEnd] = useState("");
  const [amount, setAmount] = useState("");
  const [extra, setExtra] = useState("");
  const [busy, setBusy] = useState("");
  const [rejecting, setRejecting] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ text: string; tone: "green" | "red" } | null>(null);

  if (!data) return <Screen><LoadState loading={loading} error={error} onRetry={() => reload()} /></Screen>;
  const chosen = data.types.find((t) => t.id === typeId) ?? data.types[0];
  const fail = (text: string) => setMsg({ text, tone: "red" });
  const run = async (key: string, fn: () => Promise<{ message: string }>, after?: () => void) => {
    setBusy(key); setMsg(null);
    try { const r = await fn(); setMsg({ text: r.message, tone: "green" }); after?.(); await reload(); }
    catch (e) { fail(e instanceof Error ? e.message : "Something went wrong. Please try again."); }
    finally { setBusy(""); }
  };
  const send = () => {
    if (!chosen) return fail("There is no request type to choose.");
    if (!details.trim()) return fail("Please write the details of your request.");
    if (chosen.askDates && (!valid(start) || (end !== "" && !valid(end)))) return fail("Write the dates as YYYY-MM-DD, for example 2027-01-15.");
    if (chosen.askDates && end !== "" && end < start) return fail("The end date cannot be before the start date.");
    if (chosen.askAmount && !(Number(amount) > 0)) return fail("Enter the amount.");
    void run("send", () => api("requests", { body: { typeId: chosen.id, details: details.trim(), startDate: chosen.askDates ? start : undefined, endDate: chosen.askDates && end ? end : undefined, amount: chosen.askAmount ? Number(amount) : undefined, extra: extra.trim() || undefined } }),
      () => { setAdding(false); setDetails(""); setAmount(""); setExtra(""); setEnd(""); });
  };
  const list = view === "mine" ? data.mine : data.toApprove;

  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      {msg && <Notice text={msg.text} tone={msg.tone} />}

      {data.toApprove.length > 0 && (
        <View style={st.tabs}>
          {(["mine", "approve"] as const).map((v) => (
            <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: view === v }} onPress={() => { setView(v); setAdding(false); }} style={[st.tab, view === v && st.tabOn]}>
              <Text style={[st.tabText, view === v && { color: C.white }]}>{v === "mine" ? "My requests" : `To approve (${data.toApprove.length})`}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {view === "mine" && data.types.length > 0 && !adding && <Button label="New request" icon="add-outline" onPress={() => { setAdding(true); setMsg(null); }} />}

      {view === "mine" && adding && chosen && (
        <Card>
          <Text style={st.label}>What do you need?</Text>
          <View style={st.chips}>
            {data.types.map((t) => {
              const on = t.id === chosen.id;
              return <Pressable key={t.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setTypeId(t.id)} style={[st.chip, on && st.chipOn]}><Text style={[st.chipText, on && { color: C.white }]}>{t.name}</Text></Pressable>;
            })}
          </View>
          <Text style={st.hint}>{chosen.description ? `${chosen.description} ` : ""}Decided by {chosen.approver === "HR" ? "HR" : chosen.approver === "BOTH" ? "your manager, then HR" : "your manager"}.</Text>
          <View style={{ height: 14 }} />
          {chosen.askDates && (
            <>
              <Field label="From date" value={start} onChangeText={setStart} placeholder="YYYY-MM-DD" autoCapitalize="none" keyboardType="numbers-and-punctuation" maxLength={10} />
              <Field label="To date (empty for one day)" value={end} onChangeText={setEnd} placeholder="YYYY-MM-DD" autoCapitalize="none" keyboardType="numbers-and-punctuation" maxLength={10} />
            </>
          )}
          {chosen.askAmount && <Field label={`Amount (${data.currency})`} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0" maxLength={12} />}
          {!!chosen.extraLabel && <Field label={chosen.extraLabel} value={extra} onChangeText={setExtra} maxLength={300} />}
          <Field label="Details" value={details} onChangeText={setDetails} placeholder="What you need and why" multiline maxLength={2000} />
          <View style={st.actions}>
            <View style={{ flex: 1 }}><Button label="Cancel" variant="outline" onPress={() => setAdding(false)} /></View>
            <View style={{ flex: 1 }}><Button label="Send" icon="paper-plane-outline" onPress={send} loading={busy === "send"} /></View>
          </View>
        </Card>
      )}

      {list.length === 0 ? (
        <Empty icon="file-tray-outline" title={view === "approve" ? "All caught up" : data.types.length === 0 ? "No request types yet" : "No requests yet"}
          text={view === "approve" ? "No requests are waiting for you." : data.types.length === 0 ? "Your HR team has not set up any request types yet." : "Press New request to ask for something."} />
      ) : list.map((r) => (
        <Card key={r.id}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={st.name}>{r.type}</Text>
              {view === "approve" && !!r.employee && <Text style={st.sub}>{r.employee}{r.designation ? ` · ${r.designation}` : ""}</Text>}
            </View>
            <Badge label={STATUS[r.status] ?? r.status} tone={toneOf(r.status)} />
          </View>
          <Text style={st.body}>{r.details}</Text>
          {!!r.startDate && <Text style={st.meta}>Dates: {r.endDate && r.endDate !== r.startDate ? `${day(r.startDate, false)} to ${day(r.endDate)}` : day(r.startDate)}</Text>}
          {r.amount != null && <Text style={st.meta}>Amount: {money(r.amount, data.currency)}</Text>}
          {!!r.extra && <Text style={st.meta}>{r.extraLabel ?? "Note"}: {r.extra}</Text>}
          {!!r.stage && <Text style={[st.meta, { color: C.ink, fontWeight: "600" }]}>{r.stage}</Text>}
          <Text style={st.meta}>Sent {ago(r.createdAt)}</Text>
          {(r.status === "APPROVED" || r.status === "REJECTED") && <Text style={st.decided}>{STATUS[r.status]} by {r.decidedBy ?? "an admin"}{r.decisionNote ? `: ${r.decisionNote}` : "."}</Text>}

          {view === "mine" && r.status === "PENDING" && <View style={{ marginTop: 12 }}><Button label="Cancel request" variant="outline" small onPress={() => run(`c${r.id}`, () => api(`requests/${r.id}/cancel`, { method: "POST" }))} loading={busy === `c${r.id}`} /></View>}

          {view === "approve" && (rejecting === r.id ? (
            <View style={{ marginTop: 12 }}>
              <Field label="Reason for the employee" value={note} onChangeText={setNote} placeholder="Why it cannot be approved" multiline maxLength={500} />
              <View style={st.actions}>
                <View style={{ flex: 1 }}><Button label="Back" variant="outline" small onPress={() => { setRejecting(""); setNote(""); }} /></View>
                <View style={{ flex: 1 }}><Button label="Reject" variant="danger" small loading={busy === `n${r.id}`} onPress={() => { if (!note.trim()) return fail("Please write a short reason for rejecting."); void run(`n${r.id}`, () => api(`requests/${r.id}/decide`, { body: { approve: false, note: note.trim() } }), () => { setRejecting(""); setNote(""); }); }} /></View>
              </View>
            </View>
          ) : (
            <View style={[st.actions, { marginTop: 14 }]}>
              <View style={{ flex: 1 }}><Button label="Reject" variant="outline" small icon="close-outline" onPress={() => { setRejecting(r.id); setNote(""); setMsg(null); }} /></View>
              <View style={{ flex: 1 }}><Button label="Approve" small icon="checkmark-outline" loading={busy === `y${r.id}`} onPress={() => run(`y${r.id}`, () => api(`requests/${r.id}/decide`, { body: { approve: true } }))} /></View>
            </View>
          ))}
        </Card>
      ))}
    </Screen>
  );
}

const st = StyleSheet.create({
  tabs: { flexDirection: "row", gap: 8 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, alignItems: "center" },
  tabOn: { backgroundColor: C.brand, borderColor: C.brand },
  tabText: { fontSize: 14, fontWeight: "700", color: C.ink },
  label: { fontSize: 14, fontWeight: "700", color: C.ink },
  hint: { marginTop: 10, fontSize: 13, color: C.muted, lineHeight: 19 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  chipOn: { backgroundColor: C.brand, borderColor: C.brand },
  chipText: { fontSize: 14, fontWeight: "600", color: C.ink },
  name: { fontSize: 16, fontWeight: "700", color: C.ink },
  sub: { marginTop: 1, fontSize: 13.5, color: C.muted },
  body: { marginTop: 8, fontSize: 14.5, color: C.ink, lineHeight: 21 },
  meta: { marginTop: 4, fontSize: 13.5, color: C.muted },
  decided: { marginTop: 8, fontSize: 13.5, color: C.ink, lineHeight: 19 },
  actions: { flexDirection: "row", gap: 10 },
});
