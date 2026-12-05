/** Missed punch, time correction and work-from-home requests: send one and follow the answer. */
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { addDays, api, clock, day, todayYmd } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Button, Card, Empty, Field, LoadState, Notice, Screen, SectionTitle, toneOf } from "@/components/ui";
import { C } from "@/lib/theme";

interface Limit { allowed: number; used: number }
interface Req { id: string; type: string; date: string; inTime: string | null; outTime: string | null; reason: string; status: string; decidedBy: string | null; decisionNote: string | null }
interface Data { today: string; limits: { wfh: Limit | null; punch: Limit | null }; requests: Req[] }

const TYPES = [
  { value: "WORK_FROM_HOME", label: "Work from home" },
  { value: "MISSED_PUNCH", label: "Missed check-in / out" },
  { value: "CORRECTION", label: "Time correction" },
  { value: "COMP_OFF", label: "Comp-off" },
] as const;
const LABEL: Record<string, string> = { WORK_FROM_HOME: "Work from home", MISSED_PUNCH: "Missed punch", CORRECTION: "Time correction", COMP_OFF: "Comp-off" };
const STATUS: Record<string, string> = { PENDING: "Pending", APPROVED: "Approved", REJECTED: "Rejected", CANCELLED: "Cancelled" };
const validDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T00:00:00Z`).getTime());
const validTime = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

export default function AttendanceRequest() {
  const { data, error, loading, refreshing, reload } = useLoad<Data>("attendance/requests");
  const [type, setType] = useState<(typeof TYPES)[number]["value"]>("WORK_FROM_HOME");
  const [date, setDate] = useState(todayYmd());
  const [inTime, setInTime] = useState("");
  const [outTime, setOutTime] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ text: string; tone: "green" | "red" } | null>(null);

  if (!data) return <Screen><LoadState loading={loading} error={error} onRetry={() => reload()} /></Screen>;
  const comp = type === "COMP_OFF";
  // Work from home and comp-off need no times.
  const wfh = type === "WORK_FROM_HOME" || comp;
  const limit = comp ? null : type === "WORK_FROM_HOME" ? data.limits.wfh : data.limits.punch;
  const fail = (text: string) => setMsg({ text, tone: "red" });
  const run = async (key: string, fn: () => Promise<{ message: string }>, after?: () => void) => {
    setBusy(key); setMsg(null);
    try { const r = await fn(); setMsg({ text: r.message, tone: "green" }); after?.(); await reload(); }
    catch (e) { fail(e instanceof Error ? e.message : "Something went wrong. Please try again."); }
    finally { setBusy(""); }
  };
  const send = () => {
    if (!validDate(date)) return fail("Write the date as YYYY-MM-DD, for example 2027-01-15.");
    if (date > todayYmd()) return fail("Choose today or a past date.");
    if (!wfh && !inTime && !outTime) return fail("Enter the check-in and/or check-out time.");
    if ((inTime && !validTime(inTime)) || (outTime && !validTime(outTime))) return fail("Write times as HH:MM in 24-hour form, for example 09:05 or 18:30.");
    if (reason.trim().length < 5) return fail("Please give a short reason.");
    void run("send", () => api("attendance/requests", { body: { type, date, inTime: wfh ? undefined : inTime || undefined, outTime: wfh ? undefined : outTime || undefined, reason: reason.trim() } }), () => { setReason(""); setInTime(""); setOutTime(""); });
  };
  const Quick = ({ label, onPress }: { label: string; onPress: () => void }) => <Pressable accessibilityRole="button" onPress={onPress} style={st.quick}><Text style={st.quickText}>{label}</Text></Pressable>;

  return (
    <Screen refreshing={refreshing} onRefresh={() => reload(true)}>
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      <Card>
        <Text style={st.label}>What are you asking for?</Text>
        <View style={st.chips}>
          {TYPES.map((t) => {
            const on = t.value === type;
            return <Pressable key={t.value} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { setType(t.value); setMsg(null); }} style={[st.chip, on && st.chipOn]}><Text style={[st.chipText, on && { color: C.white }]}>{t.label}</Text></Pressable>;
          })}
        </View>
        {comp && <Text style={st.hint}>For a weekend, holiday or rostered day off on which you checked in and out. When approved, a day of leave is added to your balance.</Text>}
        {limit && <Text style={[st.hint, limit.used >= limit.allowed && { color: C.red }]}>{limit.allowed === 0 ? "Your company's policy does not allow this request for you." : `${Math.max(0, limit.allowed - limit.used)} of ${limit.allowed} left this month.`}</Text>}
        <View style={{ height: 14 }} />
        <Field label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" autoCapitalize="none" keyboardType="numbers-and-punctuation" maxLength={10} />
        <View style={st.quicks}><Quick label="Today" onPress={() => setDate(todayYmd())} /><Quick label="Yesterday" onPress={() => setDate(addDays(todayYmd(), -1))} />{validDate(date) && <Text style={st.read}>{day(date)}</Text>}</View>
        {!wfh && (
          <>
            <View style={{ height: 14 }} />
            <Field label="Check-in time" value={inTime} onChangeText={setInTime} placeholder="HH:MM, e.g. 09:05" autoCapitalize="none" keyboardType="numbers-and-punctuation" maxLength={5} />
            <Field label="Check-out time" value={outTime} onChangeText={setOutTime} placeholder="HH:MM, e.g. 18:30" autoCapitalize="none" keyboardType="numbers-and-punctuation" maxLength={5} />
            <Text style={st.hint}>Fill in only the time that is missing or wrong.</Text>
          </>
        )}
        <View style={{ height: 14 }} />
        <Field label="Reason" value={reason} onChangeText={setReason} placeholder="A short note for your manager" multiline maxLength={500} />
        <Button label="Send request" icon="paper-plane-outline" onPress={send} loading={busy === "send"} />
      </Card>

      <SectionTitle>My requests</SectionTitle>
      {data.requests.length === 0 ? <Empty icon="time-outline" title="No requests yet" text="Requests you send appear here with the answer." /> : data.requests.map((r) => (
        <Card key={r.id}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
            <View style={{ flex: 1 }}><Text style={st.name}>{LABEL[r.type] ?? r.type}</Text><Text style={st.sub}>{day(r.date)}{r.inTime || r.outTime ? ` · ${r.inTime ? `in ${clock(r.inTime)}` : ""}${r.inTime && r.outTime ? ", " : ""}${r.outTime ? `out ${clock(r.outTime)}` : ""}` : ""}</Text></View>
            <Badge label={STATUS[r.status] ?? r.status} tone={toneOf(r.status)} />
          </View>
          <Text style={st.body}>{r.reason}</Text>
          {(r.status === "APPROVED" || r.status === "REJECTED") && <Text style={st.decided}>{STATUS[r.status]} by {r.decidedBy ?? "an admin"}{r.decisionNote ? `: ${r.decisionNote}` : "."}</Text>}
          {r.status === "PENDING" && <View style={{ marginTop: 12 }}><Button label="Cancel request" variant="outline" small onPress={() => run(`c${r.id}`, () => api(`attendance/requests/${r.id}/cancel`, { method: "POST" }))} loading={busy === `c${r.id}`} /></View>}
        </Card>
      ))}
    </Screen>
  );
}

const st = StyleSheet.create({
  label: { fontSize: 14, fontWeight: "700", color: C.ink },
  hint: { marginTop: 10, fontSize: 13, color: C.muted, lineHeight: 19 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
  chipOn: { backgroundColor: C.brand, borderColor: C.brand },
  chipText: { fontSize: 14, fontWeight: "600", color: C.ink },
  quicks: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 8 },
  quick: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: C.brandSoft },
  quickText: { fontSize: 13, fontWeight: "700", color: C.brandDark },
  read: { fontSize: 13.5, color: C.muted },
  name: { fontSize: 16, fontWeight: "700", color: C.ink },
  sub: { marginTop: 1, fontSize: 13.5, color: C.muted },
  body: { marginTop: 8, fontSize: 14.5, color: C.ink, lineHeight: 21 },
  decided: { marginTop: 8, fontSize: 13.5, color: C.ink, lineHeight: 19 },
});
